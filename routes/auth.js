const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database');

// ── PATIENT SIGNUP ──
router.post('/signup', (req, res) => {
  const { name, email, phone, password } = req.body;

  if (!name || !email || !phone || !password)
    return res.status(400).json({ success: false, message: 'All fields are required' });

  // Check if email exists
  const existing = db.prepare('SELECT id FROM patients WHERE email = ?').get(email);
  if (existing)
    return res.status(400).json({ success: false, message: 'Email already registered' });

  // Hash password
  const hashed = bcrypt.hashSync(password, 10);

  // Insert patient
  const result = db.prepare(
    'INSERT INTO patients (name, email, phone, password) VALUES (?, ?, ?, ?)'
  ).run(name, email, phone, hashed);

  // Generate token
  const token = jwt.sign({ id: result.lastInsertRowid, email }, process.env.JWT_SECRET, { expiresIn: '7d' });

  res.json({ success: true, message: 'Account created successfully!', token, name });
});

// ── PATIENT LOGIN ──
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ success: false, message: 'Email and password required' });

  const patient = db.prepare('SELECT * FROM patients WHERE email = ?').get(email);
  if (!patient)
    return res.status(401).json({ success: false, message: 'Invalid email or password' });

  const valid = bcrypt.compareSync(password, patient.password);
  if (!valid)
    return res.status(401).json({ success: false, message: 'Invalid email or password' });

  const token = jwt.sign({ id: patient.id, email: patient.email }, process.env.JWT_SECRET, { expiresIn: '7d' });

  res.json({ success: true, message: 'Login successful!', token, name: patient.name });
});

// ── ADMIN LOGIN ──
router.post('/admin/login', (req, res) => {
  const { email, password } = req.body;

  if (email !== process.env.ADMIN_EMAIL || password !== process.env.ADMIN_PASSWORD)
    return res.status(401).json({ success: false, message: 'Invalid admin credentials' });

  const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.json({ success: true, token });
});

// ── GET ALL PATIENTS (Admin) ──
router.get('/patients', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'admin') return res.status(403).json({ success: false, message: 'Admin only' });
    const patients = db.prepare('SELECT id, name, email, phone, created_at FROM patients ORDER BY created_at DESC').all();
    res.json({ success: true, patients });
  } catch {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
});

module.exports = router;
