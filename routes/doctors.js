const express = require('express');
const router = express.Router();
const db = require('../database');


// GET all doctors
router.get('/all', (req, res) => {
  try {
    const doctors = db.prepare(`
      SELECT * FROM doctors
      ORDER BY created_at DESC
    `).all();

    res.json({
      success: true,
      doctors
    });

  } catch (err) {
    res.json({
      success: false,
      message: err.message
    });
  }
});


// ADD doctor
router.post('/add', (req, res) => {

  const { name, specialization, phone, email } = req.body;

  if (!name) {
    return res.json({
      success: false,
      message: "Doctor name required"
    });
  }

  try {

    const result = db.prepare(`
      INSERT INTO doctors (name, specialization, phone, email)
      VALUES (?, ?, ?, ?)
    `).run(name, specialization || '', phone || '', email || '');

    res.json({
      success: true,
      doctor_id: result.lastInsertRowid
    });

  } catch (err) {

    res.json({
      success: false,
      message: err.message
    });

  }

});


// DELETE doctor
router.delete('/:id', (req, res) => {

  try {

    db.prepare(`
      DELETE FROM doctors
      WHERE id = ?
    `).run(req.params.id);

    res.json({
      success: true
    });

  } catch (err) {

    res.json({
      success: false,
      message: err.message
    });

  }

});

module.exports = router;