const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    let sql = 'SELECT * FROM students';
    let params = [];
    if (search) {
      sql += ' WHERE Student_Name LIKE ?';
      params.push(`%${search}%`);
    }
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

router.get('/summary', async (req, res) => {
  try {
    const [[totalRow]] = await db.query('SELECT COUNT(*) AS total FROM students');
    const [[maleRow]] = await db.query("SELECT COUNT(*) AS male FROM students WHERE Gender = 'Male'");
    const [[femaleRow]] = await db.query("SELECT COUNT(*) AS female FROM students WHERE Gender = 'Female'");
    res.json({ total: totalRow.total, male: maleRow.male, female: femaleRow.female });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM students WHERE Student_ID = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Student not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch student' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { Student_Name, Registration_No, Class, Gender, Support_Needs } = req.body;
    if (!Student_Name || !Registration_No || !Class || !Gender) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    const sql = `INSERT INTO students (Student_Name, Registration_No, Class, Gender, Support_Needs) VALUES (?, ?, ?, ?, ?)`;
    const [result] = await db.query(sql, [Student_Name, Registration_No, Class, Gender, Support_Needs || 'none']);
    res.status(201).json({ message: 'Student added successfully', Student_ID: result.insertId });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Registration number already exists' });
    res.status(500).json({ error: 'Failed to add student' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { Student_Name, Registration_No, Class, Gender, Support_Needs } = req.body;
    const sql = `UPDATE students SET Student_Name = ?, Registration_No = ?, Class = ?, Gender = ?, Support_Needs = ? WHERE Student_ID = ?`;
    const [result] = await db.query(sql, [Student_Name, Registration_No, Class, Gender, Support_Needs || 'none', req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Student not found' });
    res.json({ message: 'Student updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update student' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM students WHERE Student_ID = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Student not found' });
    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete student' });
  }
});

module.exports = router;