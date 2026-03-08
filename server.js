require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// ── MIDDLEWARE ──
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── ROUTES ──
app.use('/api/auth', require('./routes/auth'));
app.use('/api/appointments', require('./routes/appointments'));
const doctorRoutes = require('./routes/doctors');
app.use('/api/doctors', doctorRoutes);

// ── SERVE FRONTEND ──
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));

// ── START ──
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════╗
  ║   SmileCare Backend Running! 🦷      ║
  ║   http://localhost:${PORT}              ║
  ║   Admin: http://localhost:${PORT}/admin ║
  ╚══════════════════════════════════════╝
  `);
});
