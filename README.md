# Contact Manager (Full-Stack Application)

A full-stack Contact Manager built with Express, MongoDB (session-based authentication with `connect-mongo`), and React (Vite + Tailwind CSS + Lucide React).

---

## Folder Structure

```
contact-manager/
├── server/                 # Express + Mongoose Backend
│   ├── config/             # MongoDB connection (db.js)
│   ├── controllers/        # Auth & Contacts controllers
│   ├── middleware/         # Session requireAuth & Multer upload
│   ├── models/             # User & Contact Mongoose schemas
│   ├── routes/             # /api/auth and /api/contacts routes
│   ├── uploads/            # Contact photo storage
│   ├── .env                # Port, MongoDB URI, Session Secret
│   ├── server.js           # Server entry point
│   └── package.json
│
├── client/                 # React 19 + Vite Frontend
│   ├── src/
│   │   ├── components/     # Table, Modals, Navbar, ProtectedRoute
│   │   ├── context/        # AuthContext (session state)
│   │   ├── pages/          # Login, Signup, Dashboard
│   │   ├── App.jsx         # React Router configuration
│   │   └── index.css       # Tailwind CSS styles
│   ├── index.html
│   ├── vite.config.js      # API Proxy to backend (Port 5000)
│   └── package.json
│
├── start-all.bat           # 1-Click launcher for both Server and Client
├── start-server.bat        # Launcher for Backend
└── start-client.bat        # Launcher for Frontend
```

---

## How to Run

### Option 1: 1-Click Launch (Windows)
Double-click [`start-all.bat`](./start-all.bat). It will open two console windows and start both services.

### Option 2: Manual Start (Terminal)

#### 1. Start MongoDB (if not running)
Make sure your local MongoDB server is running:
```powershell
net start MongoDB
```

#### 2. Start Backend Server
```powershell
cd server
npm install   # If running for the first time
npm run dev
```
*Backend runs at: `http://localhost:5000`*

#### 3. Start Frontend Client
In a new terminal window:
```powershell
cd client
npm install   # If running for the first time
npm run dev
```
*Frontend runs at: `http://localhost:5173`*

---

## API Summary

- `POST /api/auth/signup`: Create user account and start session.
- `POST /api/auth/login`: Sign in with email and password.
- `POST /api/auth/logout`: Destroy session in MongoDB.
- `GET /api/auth/me`: Get current logged-in user profile.
- `GET /api/contacts`: List all contacts for the authenticated user (supports search and category filtering).
- `POST /api/contacts`: Add a new contact (supports optional avatar photo upload).
- `GET /api/contacts/:id`: View single contact.
- `PUT /api/contacts/:id`: Update contact details or photo.
- `DELETE /api/contacts/:id`: Remove contact and delete avatar photo from disk.
"# contact-manager-web-project" 
