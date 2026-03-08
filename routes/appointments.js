const express = require('express');
const router = express.Router();
const db = require('../database');
const nodemailer = require('nodemailer');
const jwt = require('jsonwebtoken');

// ── AUTH MIDDLEWARE ──
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: 'No token provided' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
}

function adminMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'admin') return res.status(403).json({ success: false, message: 'Admin only' });
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
}

// ── EMAIL HELPER ──
async function sendEmails(appointment) {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    // Email to clinic
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.CLINIC_EMAIL,
      subject: `New Appointment: ${appointment.name}`,
      html: `
        <h2>New Appointment Request</h2>
        <table style="border-collapse:collapse;width:100%">
          <tr><td style="padding:8px;border:1px solid #ddd"><b>Patient</b></td><td style="padding:8px;border:1px solid #ddd">${appointment.name}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd"><b>Phone</b></td><td style="padding:8px;border:1px solid #ddd">${appointment.phone}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd"><b>Email</b></td><td style="padding:8px;border:1px solid #ddd">${appointment.email || 'N/A'}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd"><b>Service</b></td><td style="padding:8px;border:1px solid #ddd">${appointment.service}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd"><b>Message</b></td><td style="padding:8px;border:1px solid #ddd">${appointment.message || 'None'}</td></tr>
        </table>
      `
    });

    // Confirmation to patient
    if (appointment.email) {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: appointment.email,
        subject: 'Appointment Confirmed - SmileCare Dental Clinic',
        html: `
          <h2>Hello ${appointment.name}! 👋</h2>
          <p>Your appointment request has been received.</p>
          <p><b>Service:</b> ${appointment.service}</p>
          <p>We will call you shortly to confirm the date and time.</p>
          <br>
          <p>📞 Contact us: +91 98765 43210</p>
          <p>SmileCare Dental Clinic Team</p>
        `
      });
    }
  } catch (err) {
    console.log('Email error (non-critical):', err.message);
  }
}

// ── BOOK APPOINTMENT (Public) ──
router.post('/book', (req, res) => {
  const { name, phone, email, service, message } = req.body;
  // Create patient if not exists
let patient = db.prepare('SELECT * FROM patients WHERE phone = ?').get(phone);

let patient_id;

if (!patient) {
  const result = db.prepare(`
    INSERT INTO patients (name, email, phone, password)
    VALUES (?, ?, ?, ?)
  `).run(name, email || '', phone, 'temp123');

  patient_id = result.lastInsertRowid;
} else {
  patient_id = patient.id;
}

  if (!name || !phone || !service)
    return res.status(400).json({ success: false, message: 'Name, phone and service are required' });

  // Get patient_id if logged in
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      patient_id = decoded.id;
    } catch {}
  }

  const result = db.prepare(
    'INSERT INTO appointments (patient_id, name, phone, email, service, message) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(patient_id, name, phone, email || null, service, message || null);

  // Send emails in background
  sendEmails({ name, phone, email, service, message });

  res.json({
    success: true,
    message: 'Appointment booked successfully! We will call you soon.',
    id: result.lastInsertRowid
  });
});

// ── MY APPOINTMENTS (Patient) ──
router.get('/my', authMiddleware, (req, res) => {
  const appointments = db.prepare(
    'SELECT * FROM appointments WHERE patient_id = ? ORDER BY created_at DESC'
  ).all(req.user.id);

  res.json({ success: true, appointments });
});

// ── ALL APPOINTMENTS ──
router.get('/all', (req, res) => {

  const appointments = db.prepare(
    'SELECT * FROM appointments ORDER BY created_at DESC'
  ).all();

  res.json({
    success: true,
    appointments
  });

});

// ── UPDATE STATUS (Admin) ──
router.put('/:id/status', adminMiddleware, (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
  if (!validStatuses.includes(status))
    return res.status(400).json({ success: false, message: 'Invalid status' });

  db.prepare('UPDATE appointments SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ success: true, message: 'Status updated' });
});

// ── DELETE APPOINTMENT (Admin) ──
router.delete('/:id', adminMiddleware, (req, res) => {
  db.prepare('DELETE FROM appointments WHERE id = ?').run(req.params.id);
  res.json({ success: true, message: 'Appointment deleted' });
});

module.exports = router;
router.get('/all', (req, res) => {

  const appointments = db.prepare(
    'SELECT * FROM appointments ORDER BY created_at DESC'
  ).all();

  res.json({ success: true, appointments });

});