import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = 5000;
const JWT_SECRET = 'nationalpark2024';

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database('./national.db', (err) => {
  if (err) console.error(err.message);
  else console.log('Connected to SQLite database');
});

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE,
    password TEXT NOT NULL
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS cars (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plateNumber TEXT UNIQUE NOT NULL,
    driverName TEXT NOT NULL,
    phoneNumber TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plateNumber TEXT NOT NULL,
    driverName TEXT NOT NULL,
    duration TEXT NOT NULL,
    amount REAL NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS parkingrecords (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plateNumber TEXT NOT NULL,
    driverName TEXT NOT NULL,
    phoneNumber TEXT NOT NULL,
    entryTime DATETIME DEFAULT CURRENT_TIMESTAMP,
    exitTime DATETIME,
    duration TEXT,
    amount REAL,
    status TEXT DEFAULT 'active',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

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

app.post('/api/register', (req, res) => {
  const { username, email, password } = req.body;
  const hashedPassword = bcrypt.hashSync(password, 8);
  
  db.run(`INSERT INTO users (username, email, password) VALUES (?, ?, ?)`,
    [username, email || null, hashedPassword],
    function(err) {
      if (err) return res.status(400).json({ error: 'Username or email already exists' });
      res.json({ message: 'User created successfully' });
    }
  );
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  
  db.get(`SELECT * FROM users WHERE username = ?`, [username], (err, user) => {
    if (err || !user) return res.status(400).json({ error: 'User not found' });
    
    const validPassword = bcrypt.compareSync(password, user.password);
    if (!validPassword) return res.status(400).json({ error: 'Invalid password' });
    
    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, username: user.username });
  });
});

app.get('/api/cars', authenticateToken, (req, res) => {
  db.all(`SELECT * FROM cars ORDER BY createdAt DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/cars', authenticateToken, (req, res) => {
  const { plateNumber, driverName, phoneNumber } = req.body;
  
  db.run(`INSERT INTO cars (plateNumber, driverName, phoneNumber) VALUES (?, ?, ?)`,
    [plateNumber, driverName, phoneNumber],
    function(err) {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ id: this.lastID, plateNumber, driverName, phoneNumber });
    }
  );
});

app.put('/api/cars/:id', authenticateToken, (req, res) => {
  const { plateNumber, driverName, phoneNumber } = req.body;
  const { id } = req.params;
  
  db.run(`UPDATE cars SET plateNumber = ?, driverName = ?, phoneNumber = ? WHERE id = ?`,
    [plateNumber, driverName, phoneNumber, id],
    function(err) {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ message: 'Car updated successfully' });
    }
  );
});

app.delete('/api/cars/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  
  db.run(`DELETE FROM cars WHERE id = ?`, [id], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ message: 'Car deleted successfully' });
  });
});

app.get('/api/payments', authenticateToken, (req, res) => {
  db.all(`SELECT * FROM payments ORDER BY createdAt DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/payments', authenticateToken, (req, res) => {
  const { plateNumber, driverName, duration, amount } = req.body;
  
  db.run(`INSERT INTO payments (plateNumber, driverName, duration, amount) VALUES (?, ?, ?, ?)`,
    [plateNumber, driverName, duration, amount],
    function(err) {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ id: this.lastID, plateNumber, driverName, duration, amount });
    }
  );
});

app.put('/api/payments/:id', authenticateToken, (req, res) => {
  const { plateNumber, driverName, duration, amount } = req.body;
  const { id } = req.params;
  
  db.run(`UPDATE payments SET plateNumber = ?, driverName = ?, duration = ?, amount = ? WHERE id = ?`,
    [plateNumber, driverName, duration, amount, id],
    function(err) {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ message: 'Payment updated successfully' });
    }
  );
});

app.delete('/api/payments/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  
  db.run(`DELETE FROM payments WHERE id = ?`, [id], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ message: 'Payment deleted successfully' });
  });
});

app.get('/api/parkingrecords', authenticateToken, (req, res) => {
  db.all(`SELECT * FROM parkingrecords ORDER BY createdAt DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/parkingrecords', authenticateToken, (req, res) => {
  const { plateNumber, driverName, phoneNumber } = req.body;
  
  db.run(`INSERT INTO parkingrecords (plateNumber, driverName, phoneNumber) VALUES (?, ?, ?)`,
    [plateNumber, driverName, phoneNumber],
    function(err) {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ id: this.lastID, plateNumber, driverName, phoneNumber, status: 'active' });
    }
  );
});

app.put('/api/parkingrecords/:id', authenticateToken, (req, res) => {
  const { exitTime, duration, amount } = req.body;
  const { id } = req.params;
  
  db.run(`UPDATE parkingrecords SET exitTime = ?, duration = ?, amount = ?, status = 'completed' WHERE id = ?`,
    [exitTime, duration, amount, id],
    function(err) {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ message: 'Parking record updated successfully' });
    }
  );
});

app.delete('/api/parkingrecords/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  
  db.run(`DELETE FROM parkingrecords WHERE id = ?`, [id], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ message: 'Parking record deleted successfully' });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});