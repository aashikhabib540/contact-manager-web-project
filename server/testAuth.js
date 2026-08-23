const http = require('http');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const { app, server } = require('./server');

const BASE_URL = 'http://127.0.0.1:5000';

// Helper to make HTTP requests and preserve cookies
function request(method, path, body = null, cookie = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const postData = body ? JSON.stringify(body) : '';

    const headers = {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
    };

    if (cookie) {
      headers['Cookie'] = cookie;
    }

    const req = http.request(
      url,
      {
        method,
        headers,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          let parsed;
          try {
            parsed = data ? JSON.parse(data) : {};
          } catch (e) {
            parsed = data;
          }
          resolve({
            status: res.statusCode,
            headers: res.headers,
            data: parsed,
            cookies: res.headers['set-cookie'],
          });
        });
      }
    );

    req.on('error', reject);
    if (postData) {
      req.write(postData);
    }
    req.end();
  });
}

async function runTests() {
  console.log('\n================ STARTING AUTHENTICATION TESTS ================');
  let sessionCookie = null;
  const testEmail = `testuser_${Date.now()}@example.com`;
  const testPassword = 'Password123!';
  const testName = 'Alex Mercer';

  try {
    // 1. Health check
    console.log('\n[TEST 1] GET /api/health');
    const health = await request('GET', '/api/health');
    console.log(`Status: ${health.status}`, health.data);
    if (health.status !== 200) throw new Error('Health check failed');

    // 2. Signup
    console.log(`\n[TEST 2] POST /api/auth/signup (email: ${testEmail})`);
    const signupRes = await request('POST', '/api/auth/signup', {
      name: testName,
      email: testEmail,
      password: testPassword,
    });
    console.log(`Status: ${signupRes.status}`, signupRes.data);
    if (signupRes.status !== 201) throw new Error('Signup failed');
    if (!signupRes.data.user || signupRes.data.user.passwordHash) {
      throw new Error('User passwordHash leaked in signup response!');
    }
    if (!signupRes.cookies || signupRes.cookies.length === 0) {
      throw new Error('No session cookie returned on signup!');
    }
    sessionCookie = signupRes.cookies[0].split(';')[0];
    console.log(`Captured Session Cookie: ${sessionCookie}`);

    // 3. GET /me with session cookie
    console.log('\n[TEST 3] GET /api/auth/me (Authenticated)');
    const meRes = await request('GET', '/api/auth/me', null, sessionCookie);
    console.log(`Status: ${meRes.status}`, meRes.data);
    if (meRes.status !== 200 || meRes.data.user.email !== testEmail.toLowerCase()) {
      throw new Error('GET /me failed or returned incorrect user');
    }
    if (meRes.data.user.passwordHash) {
      throw new Error('User passwordHash leaked in /me response!');
    }

    // 4. GET /me without session cookie
    console.log('\n[TEST 4] GET /api/auth/me (Unauthenticated -> should be 401)');
    const meUnauth = await request('GET', '/api/auth/me');
    console.log(`Status: ${meUnauth.status}`, meUnauth.data);
    if (meUnauth.status !== 401) {
      throw new Error(`Expected 401 for unauthenticated /me, got ${meUnauth.status}`);
    }

    // 5. Inspect MongoDB session store to verify only userId is stored
    console.log('\n[TEST 5] Verifying MongoDB Session Document (No password leaked)');
    const sessionCollection = mongoose.connection.collection('sessions');
    const sessions = await sessionCollection.find({}).toArray();
    console.log(`Found ${sessions.length} session(s) in database`);
    if (sessions.length > 0) {
      const latestSession = sessions[sessions.length - 1];
      console.log('Session document contents from Mongo:', latestSession.session);
      const parsedSession = JSON.parse(latestSession.session);
      if (!parsedSession.userId) {
        throw new Error('userId not found in Mongo session document');
      }
      if (parsedSession.password || parsedSession.passwordHash || parsedSession.password_hash) {
        throw new Error('CRITICAL: Password found inside MongoDB session store!');
      }
      console.log('✔ Verified: Only userId is stored in the database session');
    }

    // 6. Logout
    console.log('\n[TEST 6] POST /api/auth/logout');
    const logoutRes = await request('POST', '/api/auth/logout', null, sessionCookie);
    console.log(`Status: ${logoutRes.status}`, logoutRes.data);
    if (logoutRes.status !== 200) throw new Error('Logout failed');

    // 7. GET /me after logout with old session cookie -> should fail with 401
    console.log('\n[TEST 7] GET /api/auth/me after logout (should be 401)');
    const meAfterLogout = await request('GET', '/api/auth/me', null, sessionCookie);
    console.log(`Status: ${meAfterLogout.status}`, meAfterLogout.data);
    if (meAfterLogout.status !== 401) {
      throw new Error(`Expected 401 after logout, got ${meAfterLogout.status}`);
    }

    // 8. Login with wrong password -> should fail with 401
    console.log('\n[TEST 8] POST /api/auth/login (Invalid Password -> should be 401)');
    const wrongLoginRes = await request('POST', '/api/auth/login', {
      email: testEmail,
      password: 'WrongPassword!',
    });
    console.log(`Status: ${wrongLoginRes.status}`, wrongLoginRes.data);
    if (wrongLoginRes.status !== 401) {
      throw new Error(`Expected 401 for wrong password, got ${wrongLoginRes.status}`);
    }

    // 9. Login with correct password -> should succeed with 200
    console.log('\n[TEST 9] POST /api/auth/login (Valid Credentials)');
    const loginRes = await request('POST', '/api/auth/login', {
      email: testEmail,
      password: testPassword,
    });
    console.log(`Status: ${loginRes.status}`, loginRes.data);
    if (loginRes.status !== 200 || !loginRes.data.user) {
      throw new Error('Login failed');
    }
    const newSessionCookie = loginRes.cookies[0].split(';')[0];
    console.log(`New Session Cookie: ${newSessionCookie}`);

    // 10. GET /me with new session cookie
    console.log('\n[TEST 10] GET /api/auth/me with newly logged in session');
    const meNewRes = await request('GET', '/api/auth/me', null, newSessionCookie);
    console.log(`Status: ${meNewRes.status}`, meNewRes.data);
    if (meNewRes.status !== 200 || meNewRes.data.user.email !== testEmail.toLowerCase()) {
      throw new Error('GET /me with new session failed');
    }

    console.log('\n================ ALL 10 TESTS PASSED SUCCESSFULLY! ================');
  } catch (err) {
    console.error('\n❌ Test Error:', err);
    process.exitCode = 1;
  } finally {
    server.close(() => {
      console.log('HTTP Server closed');
      mongoose.connection.close(false).then(() => {
        console.log('MongoDB connection closed');
        process.exit(process.exitCode || 0);
      });
    });
  }
}

// Wait for DB to connect before running test
setTimeout(runTests, 1500);
