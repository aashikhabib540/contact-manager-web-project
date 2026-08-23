const http = require('http');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const { app, server } = require('./server');

const BASE_URL = 'http://127.0.0.1:5000';

function request(method, reqPath, body = null, cookie = null, contentType = 'application/json', rawBuffer = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(reqPath, BASE_URL);
    let postData = '';
    const headers = {};

    if (rawBuffer) {
      headers['Content-Type'] = contentType;
      headers['Content-Length'] = rawBuffer.length;
    } else if (body) {
      postData = typeof body === 'string' ? body : JSON.stringify(body);
      headers['Content-Type'] = contentType;
      headers['Content-Length'] = Buffer.byteLength(postData);
    }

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
    if (rawBuffer) {
      req.write(rawBuffer);
    } else if (postData) {
      req.write(postData);
    }
    req.end();
  });
}

// Build multipart/form-data payload for testing file upload with multer
function buildMultipartPayload(fields, fileField = null) {
  const boundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);
  const chunks = [];

  for (const [key, value] of Object.entries(fields)) {
    chunks.push(
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="${key}"\r\n\r\n${value}\r\n`
      )
    );
  }

  if (fileField) {
    chunks.push(
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="${fileField.fieldName}"; filename="${fileField.filename}"\r\nContent-Type: ${fileField.mimeType}\r\n\r\n`
      )
    );
    chunks.push(fileField.content);
    chunks.push(Buffer.from('\r\n'));
  }

  chunks.push(Buffer.from(`--${boundary}--\r\n`));

  return {
    contentType: `multipart/form-data; boundary=${boundary}`,
    buffer: Buffer.concat(chunks),
  };
}

async function runContactsTests() {
  console.log('\n================ STARTING CONTACTS REST API TESTS ================');
  try {
    // 1. Unauthenticated checks
    console.log('\n[TEST 1] GET /api/contacts without auth -> Expect 401');
    const unauthGet = await request('GET', '/api/contacts');
    console.log(`Status: ${unauthGet.status}`, unauthGet.data);
    if (unauthGet.status !== 401) throw new Error('Unauthenticated GET did not return 401');

    console.log('\n[TEST 2] POST /api/contacts without auth -> Expect 401');
    const unauthPost = await request('POST', '/api/contacts', { name: 'Test', phone: '12345' });
    console.log(`Status: ${unauthPost.status}`, unauthPost.data);
    if (unauthPost.status !== 401) throw new Error('Unauthenticated POST did not return 401');

    // 2. Create User 1 (Alice) & User 2 (Bob)
    const aliceEmail = `alice_${Date.now()}@example.com`;
    const bobEmail = `bob_${Date.now()}@example.com`;

    console.log(`\n[SETUP] Creating Alice (${aliceEmail})...`);
    const aliceSignup = await request('POST', '/api/auth/signup', {
      name: 'Alice Smith',
      email: aliceEmail,
      password: 'AlicePassword123!',
    });
    const aliceCookie = aliceSignup.cookies[0].split(';')[0];

    console.log(`[SETUP] Creating Bob (${bobEmail})...`);
    const bobSignup = await request('POST', '/api/auth/signup', {
      name: 'Bob Jones',
      email: bobEmail,
      password: 'BobPassword123!',
    });
    const bobCookie = bobSignup.cookies[0].split(';')[0];

    // 3. Validation checks under Alice's session
    console.log('\n[TEST 3] Alice POST /api/contacts with missing name -> Expect 400');
    const valName = await request('POST', '/api/contacts', { phone: '1234567890' }, aliceCookie);
    console.log(`Status: ${valName.status}`, valName.data);
    if (valName.status !== 400) throw new Error('Missing name did not return 400');

    console.log('\n[TEST 4] Alice POST /api/contacts with missing phone -> Expect 400');
    const valPhone = await request('POST', '/api/contacts', { name: 'No Phone Contact' }, aliceCookie);
    console.log(`Status: ${valPhone.status}`, valPhone.data);
    if (valPhone.status !== 400) throw new Error('Missing phone did not return 400');

    // 4. Create Alice's Contacts
    console.log('\n[TEST 5] Alice creates Contact A1 (Charlie - Family)');
    const contactA1Res = await request(
      'POST',
      '/api/contacts',
      {
        name: 'Charlie Smith',
        phone: '+1 555 123 4567',
        email: 'charlie@example.com',
        address: '123 Main St, Springfield',
        notes: 'Brother',
        category: 'Family',
      },
      aliceCookie
    );
    console.log(`Status: ${contactA1Res.status}`, contactA1Res.data);
    if (contactA1Res.status !== 201 || !contactA1Res.data.contact._id) {
      throw new Error('Failed to create Contact A1');
    }
    const contactA1Id = contactA1Res.data.contact._id;

    console.log('\n[TEST 6] Alice creates Contact A2 (Diana - Work)');
    const contactA2Res = await request(
      'POST',
      '/api/contacts',
      {
        name: 'Diana Prince',
        phone: '+1 555 987 6543',
        email: 'diana@themyscira.io',
        category: 'Work',
      },
      aliceCookie
    );
    console.log(`Status: ${contactA2Res.status}`, contactA2Res.data);
    if (contactA2Res.status !== 201) throw new Error('Failed to create Contact A2');
    const contactA2Id = contactA2Res.data.contact._id;

    // 5. Create Bob's Contact
    console.log('\n[TEST 7] Bob creates Contact B1 (Edward - Friend)');
    const contactB1Res = await request(
      'POST',
      '/api/contacts',
      {
        name: 'Edward Nygma',
        phone: '+1 555 777 8888',
        email: 'edward@riddles.com',
        category: 'Friend',
      },
      bobCookie
    );
    console.log(`Status: ${contactB1Res.status}`, contactB1Res.data);
    if (contactB1Res.status !== 201) throw new Error('Failed to create Contact B1');
    const contactB1Id = contactB1Res.data.contact._id;

    // 6. Test Multi-User Isolation on GET /api/contacts
    console.log('\n[TEST 8] Alice GET /api/contacts -> Expect exactly 2 contacts belonging to Alice');
    const aliceList = await request('GET', '/api/contacts', null, aliceCookie);
    console.log(`Status: ${aliceList.status}, Count: ${aliceList.data.count}`);
    if (aliceList.status !== 200 || aliceList.data.count !== 2) {
      throw new Error(`Expected Alice to see 2 contacts, saw ${aliceList.data.count}`);
    }
    const aliceContactIds = aliceList.data.contacts.map((c) => c._id);
    if (aliceContactIds.includes(contactB1Id)) {
      throw new Error('CRITICAL SECURITY LEAK: Bob Contact B1 appeared in Alice contacts list!');
    }

    console.log('\n[TEST 9] Bob GET /api/contacts -> Expect exactly 1 contact belonging to Bob');
    const bobList = await request('GET', '/api/contacts', null, bobCookie);
    console.log(`Status: ${bobList.status}, Count: ${bobList.data.count}`);
    if (bobList.status !== 200 || bobList.data.count !== 1) {
      throw new Error(`Expected Bob to see 1 contact, saw ${bobList.data.count}`);
    }
    if (bobList.data.contacts[0]._id !== contactB1Id) {
      throw new Error('Bob did not receive his own contact');
    }

    // 7. Test Cross-User Access Prevention (Alice attempts to read/update/delete Bob's contact)
    console.log(`\n[TEST 10] Alice attempts GET /api/contacts/${contactB1Id} (Bob's contact) -> Expect 404`);
    const crossGet = await request('GET', `/api/contacts/${contactB1Id}`, null, aliceCookie);
    console.log(`Status: ${crossGet.status}`, crossGet.data);
    if (crossGet.status !== 404) {
      throw new Error(`Expected 404 for cross-user GET, received ${crossGet.status}`);
    }

    console.log(`\n[TEST 11] Alice attempts PUT /api/contacts/${contactB1Id} (Bob's contact) -> Expect 404`);
    const crossPut = await request(
      'PUT',
      `/api/contacts/${contactB1Id}`,
      { name: 'Hacked by Alice' },
      aliceCookie
    );
    console.log(`Status: ${crossPut.status}`, crossPut.data);
    if (crossPut.status !== 404) {
      throw new Error(`Expected 404 for cross-user PUT, received ${crossPut.status}`);
    }

    console.log(`\n[TEST 12] Alice attempts DELETE /api/contacts/${contactB1Id} (Bob's contact) -> Expect 404`);
    const crossDelete = await request('DELETE', `/api/contacts/${contactB1Id}`, null, aliceCookie);
    console.log(`Status: ${crossDelete.status}`, crossDelete.data);
    if (crossDelete.status !== 404) {
      throw new Error(`Expected 404 for cross-user DELETE, received ${crossDelete.status}`);
    }

    // Verify Bob's contact is still pristine
    const bobVerify = await request('GET', `/api/contacts/${contactB1Id}`, null, bobCookie);
    if (bobVerify.status !== 200 || bobVerify.data.contact.name !== 'Edward Nygma') {
      throw new Error("Bob's contact was corrupted or altered by cross-user requests!");
    }
    console.log("✔ Verified: Bob's data remained completely protected and untouched");

    // 8. Individual Contact Operations by Owner
    console.log(`\n[TEST 13] Alice GET /api/contacts/${contactA1Id} -> Expect 200`);
    const getA1 = await request('GET', `/api/contacts/${contactA1Id}`, null, aliceCookie);
    console.log(`Status: ${getA1.status}`, getA1.data);
    if (getA1.status !== 200 || getA1.data.contact.name !== 'Charlie Smith') {
      throw new Error('Failed to fetch Contact A1');
    }

    console.log(`\n[TEST 14] Alice PUT /api/contacts/${contactA1Id} (Update address & notes) -> Expect 200`);
    const updateA1 = await request(
      'PUT',
      `/api/contacts/${contactA1Id}`,
      { address: '999 New Boulevard, Metropolis', notes: 'Updated notes' },
      aliceCookie
    );
    console.log(`Status: ${updateA1.status}`, updateA1.data);
    if (
      updateA1.status !== 200 ||
      updateA1.data.contact.address !== '999 New Boulevard, Metropolis' ||
      updateA1.data.contact.notes !== 'Updated notes'
    ) {
      throw new Error('Failed to update Contact A1');
    }

    console.log('\n[TEST 15] Invalid ObjectId format check -> Expect 400');
    const invalidIdCheck = await request('GET', '/api/contacts/invalid-id-xyz', null, aliceCookie);
    console.log(`Status: ${invalidIdCheck.status}`, invalidIdCheck.data);
    if (invalidIdCheck.status !== 400) {
      throw new Error(`Expected 400 for invalid ObjectId, got ${invalidIdCheck.status}`);
    }

    // 9. Multer File Upload Test (POST & PUT & file deletion on DELETE)
    console.log('\n[TEST 16] Multer File Upload: Alice creates Contact with image avatar');
    const dummyImageBuffer = Buffer.from(
      '\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15c4\x00\x00\x00\nIDATx\x9cc\x00\x01\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82'
    );
    const multipartData = buildMultipartPayload(
      {
        name: 'Frankie Avatar',
        phone: '+1 555 444 3333',
        category: 'Personal',
      },
      {
        fieldName: 'avatar',
        filename: 'test-avatar.png',
        mimeType: 'image/png',
        content: dummyImageBuffer,
      }
    );

    const uploadPost = await request(
      'POST',
      '/api/contacts',
      null,
      aliceCookie,
      multipartData.contentType,
      multipartData.buffer
    );
    console.log(`Status: ${uploadPost.status}`, uploadPost.data);
    if (uploadPost.status !== 201 || !uploadPost.data.contact.avatar) {
      throw new Error('Failed to create contact with uploaded avatar');
    }
    const uploadedAvatarPath = uploadPost.data.contact.avatar;
    const uploadedContactId = uploadPost.data.contact._id;
    console.log(`Generated Avatar URL: ${uploadedAvatarPath}`);

    // Verify file actually exists on disk
    const diskPath = path.join(__dirname, uploadedAvatarPath);
    if (!fs.existsSync(diskPath)) {
      throw new Error(`Uploaded file not found on disk at: ${diskPath}`);
    }
    console.log(`✔ File confirmed on disk: ${diskPath}`);

    // Test deleting contact cleans up the avatar
    console.log(`\n[TEST 17] Alice DELETE /api/contacts/${uploadedContactId} -> cleans up avatar from disk`);
    const deleteAvatarContact = await request(
      'DELETE',
      `/api/contacts/${uploadedContactId}`,
      null,
      aliceCookie
    );
    console.log(`Status: ${deleteAvatarContact.status}`, deleteAvatarContact.data);
    if (deleteAvatarContact.status !== 200) {
      throw new Error('Failed to delete avatar contact');
    }
    if (fs.existsSync(diskPath)) {
      throw new Error('Avatar file was NOT deleted from disk upon contact removal!');
    }
    console.log('✔ Verified: File successfully cleaned up from disk on deletion');

    // 10. Delete Contact A2
    console.log(`\n[TEST 18] Alice DELETE /api/contacts/${contactA2Id}`);
    const deleteA2 = await request('DELETE', `/api/contacts/${contactA2Id}`, null, aliceCookie);
    console.log(`Status: ${deleteA2.status}`, deleteA2.data);
    if (deleteA2.status !== 200) throw new Error('Failed to delete Contact A2');

    const verifyDeleted = await request('GET', `/api/contacts/${contactA2Id}`, null, aliceCookie);
    if (verifyDeleted.status !== 404) {
      throw new Error('Deleted contact still accessible!');
    }

    console.log('\n================ ALL 18 CONTACTS REST API TESTS PASSED! ================');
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

setTimeout(runContactsTests, 1500);
