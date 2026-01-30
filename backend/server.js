
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const User = require('./models/User');

const app = express();

app.use(express.json({ limit: '10mb' }));
app.use(cors());

// --- CONFIG ---
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'secret_key_change_me_in_prod';

// --- MIDDLEWARE ---
const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Access denied' });

  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid Token' });
  }
};

// --- API ROUTES ---

// 1. SIGNUP
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, ...rest } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      ...rest,
      id: crypto.randomUUID(),
      email,
      passwordHash: hashedPassword, 
    });

    await newUser.save();
    const token = jwt.sign({ id: newUser.id }, JWT_SECRET);
    res.json({ token, user: newUser });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// 2. LOGIN
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'User not found' });

    const validPass = await bcrypt.compare(password, user.passwordHash);
    if (!validPass) return res.status(400).json({ error: 'Invalid password' });

    const token = jwt.sign({ id: user.id }, JWT_SECRET);
    res.json({ token, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// 3. CHANGE PASSWORD
app.post('/api/auth/change-password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findOne({ id: req.user.id });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const validPass = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!validPass) return res.status(400).json({ error: 'Current password incorrect' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    await User.findOneAndUpdate({ id: req.user.id }, { passwordHash: hashedPassword });
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// 4. SYNC / GET USER
app.get('/api/user/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findOne({ id: req.user.id });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. RESTORE
app.post('/api/user/restore', authMiddleware, async (req, res) => {
    try {
        const userData = req.body;
        if (userData.id !== req.user.id) return res.status(403).json({ error: "ID mismatch"});
        const user = new User(userData);
        await user.save();
        res.json({ user });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 6. UPDATE USER
app.put('/api/user/update', authMiddleware, async (req, res) => {
  try {
    const updates = req.body;
    delete updates.id;
    delete updates.passwordHash;
    delete updates.email; 
    delete updates._id;
    const user = await User.findOneAndUpdate({ id: req.user.id }, updates);
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- SERVE STATIC FRONTEND (FULLSTACK) ---
app.use(express.static(path.join(__dirname, '../dist')));

app.get('*', (req, res) => {
  const indexPath = path.join(__dirname, '../dist/index.html');
  if (req.accepts('html')) {
      if (fs.existsSync(indexPath)) {
          res.sendFile(indexPath);
          return;
      } else {
          res.status(200).send("<html><body><h1>Backend Running</h1><p>Frontend not found. Please run <code>npm run build</code>.</p></body></html>");
          return;
      }
  }
  res.status(404).send('Not Found');
});

app.listen(PORT, () => console.log(`\n🚀 Fullstack Server running on port ${PORT}\n📁 Database: backend/database/users.json`));
