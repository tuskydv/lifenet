const express = require('express');
const serverless = require('serverless-http');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// MySQL connection
const dbConfig = {
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE || 'lifenet',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

// JWT secret
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Role-based access
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    next();
  };
};

// Auth routes
app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const user = rows[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign({ user_id: user.user_id, role: user.role }, JWT_SECRET);
    res.json({ token, user: { user_id: user.user_id, email: user.email, role: user.role } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Categories
app.get('/categories', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM organ_category');
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/categories', authenticateToken, requireRole(['ADMIN']), async (req, res) => {
  try {
    const { name, description, expiration_hours } = req.body;
    const [result] = await pool.execute(
      'INSERT INTO organ_category (name, description, expiration_hours) VALUES (?, ?, ?)',
      [name, description, expiration_hours]
    );
    res.status(201).json({ category_id: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Organs
app.get('/organs', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT o.*, c.name as category_name
      FROM organ o
      LEFT JOIN organ_category c ON o.category_id = c.category_id
    `);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/organs', authenticateToken, requireRole(['ADMIN', 'HOSPITAL']), async (req, res) => {
  try {
    const { category_id, description, time_window_hours, units, pin_code } = req.body;
    const [result] = await pool.execute(
      'INSERT INTO organ (category_id, description, time_window_hours, units, pin_code) VALUES (?, ?, ?, ?, ?)',
      [category_id, description, time_window_hours, units, pin_code]
    );
    res.status(201).json({ organ_id: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Requests
app.get('/requests', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT r.*, h.hospital_name
      FROM request r
      LEFT JOIN hospital h ON r.hospital_id = h.hospital_id
    `);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/requests', authenticateToken, requireRole(['HOSPITAL']), async (req, res) => {
  try {
    const { request_type, details, organ_name, blood_group, quantity, priority } = req.body;
    // Get hospital_id from user
    const [hospitalRows] = await pool.execute('SELECT hospital_id FROM hospital WHERE user_id = ?', [req.user.user_id]);
    if (hospitalRows.length === 0) {
      return res.status(400).json({ message: 'Hospital not found' });
    }
    const hospital_id = hospitalRows[0].hospital_id;
    const [result] = await pool.execute(
      'INSERT INTO request (hospital_id, request_type, details, organ_name, blood_group, quantity, priority) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [hospital_id, request_type, details, organ_name, blood_group, quantity, priority]
    );
    res.status(201).json({ request_id: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Centers
app.get('/centers', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM hospital');
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Blood Inventory
app.get('/blood-inventory', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT bi.*, bb.bank_name
      FROM blood_inventory bi
      LEFT JOIN blood_bank bb ON bi.bank_id = bb.bank_id
    `);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/blood-inventory/:inventory_id', authenticateToken, requireRole(['BLOODBANK']), async (req, res) => {
  try {
    const { units } = req.body;
    await pool.execute('UPDATE blood_inventory SET units = ? WHERE inventory_id = ?', [units, req.params.inventory_id]);
    res.json({ message: 'Updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Alerts
app.get('/alerts', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM emergency_alert ORDER BY created_at DESC');
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// KPIs
app.get('/kpis', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM v_kpis');
    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = app;
module.exports.handler = serverless(app);
