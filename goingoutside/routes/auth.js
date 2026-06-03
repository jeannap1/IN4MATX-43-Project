const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();
const store = require('../data/store');

/* v8 ignore next */
const JWT_SECRET = process.env.JWT_SECRET || 'change-me-in-production';
const COOKIE_NAME = 'go_token';
const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  /* v8 ignore next */
  secure: process.env.NODE_ENV === 'production',
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password)
    return res.status(400).json({ error: 'All fields are required.' });

  if (password.length < 6)
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });

  const exists = store.findUser(email) || store.findUser(username);
  if (exists)
    return res.status(409).json({ error: 'Username or email already taken.' });

  const passwordHash = await bcrypt.hash(password, 12);
  store.addUser({ username, email, passwordHash });

  const token = jwt.sign({ username, email }, JWT_SECRET, { expiresIn: '7d' });
  res.cookie(COOKIE_NAME, token, COOKIE_OPTS);
  res.status(201).json({ username, email });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { identifier, password } = req.body; // identifier = username OR email

  if (!identifier || !password)
    return res.status(400).json({ error: 'All fields are required.' });

  const user = store.findUser(identifier);
  if (!user)
    return res.status(401).json({ error: 'Invalid credentials.' });

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid)
    return res.status(401).json({ error: 'Invalid credentials.' });

  const token = jwt.sign(
    { username: user.username, email: user.email },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
  res.cookie(COOKIE_NAME, token, COOKIE_OPTS);
  res.json({ username: user.username, email: user.email });
});

// POST /api/auth/logout
router.post('/logout', (_req, res) => {
  res.clearCookie(COOKIE_NAME);
  res.json({ message: 'Logged out.' });
});

module.exports = router;
