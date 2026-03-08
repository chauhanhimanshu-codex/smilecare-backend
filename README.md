# 🦷 SmileCare Dental Clinic — Backend

## ⚡ Quick Setup (5 minutes)

### Step 1 — Install Node.js
Download from: https://nodejs.org (choose LTS version)

### Step 2 — Open this folder in VS Code terminal
```
cd smilecare-backend
```

### Step 3 — Install packages
```
npm install
```

### Step 4 — Configure email (optional)
Open `.env` file and update:
```
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
```
To get Gmail App Password:
- Go to Google Account → Security → 2-Step Verification → App Passwords
- Generate password for "Mail"

### Step 5 — Start the server
```
npm start
```

### Step 6 — Open in browser
- Website: http://localhost:3000
- Admin Panel: http://localhost:3000/admin

---

## 🔐 Admin Login
- Email: admin@smilecare.com
- Password: admin123

(Change these in .env file)

---

## 📁 File Structure
```
smilecare-backend/
├── server.js          ← Main server
├── database.js        ← SQLite database
├── routes/
│   ├── auth.js        ← Login, signup
│   └── appointments.js ← Booking, management
├── public/
│   ├── index.html     ← Your dental website
│   └── admin.html     ← Admin panel
├── .env               ← Config (email, passwords)
└── package.json
```

---

## 🌐 API Endpoints

### Auth
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/auth/signup | Patient register |
| POST | /api/auth/login | Patient login |
| POST | /api/auth/admin/login | Admin login |

### Appointments
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/appointments/book | Book appointment |
| GET | /api/appointments/my | My appointments (patient) |
| GET | /api/appointments/all | All appointments (admin) |
| PUT | /api/appointments/:id/status | Update status (admin) |
| DELETE | /api/appointments/:id | Delete (admin) |

---

## 💡 Next Steps
1. Copy your `dental_clinic.html` into the `public/` folder as `index.html`
2. The form will now save real appointments to the database
3. Check admin panel to see all bookings

Built with Node.js + Express + SQLite 🚀
