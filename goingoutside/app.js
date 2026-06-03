// Express app definition split out from server.js so Supertest can mount the
// app directly without binding to a port.
require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const friendsRoutes = require('./routes/friends');
const trailsRoutes = require('./routes/trails');
const { requireAuth } = require('./middleware/auth');

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '6mb' })); // room for profile photo data URLs
app.use(cookieParser());

// Public static files (landing, login page)
app.use(express.static(path.join(__dirname, 'public')));

// Auth routes (register, login, logout)
app.use('/api/auth', authRoutes);

// Profile / settings (protected inside the router)
app.use('/api/profile', profileRoutes);

// Friend profiles (map pins + messages)
app.use('/api/friends', friendsRoutes);

// Trail catalog (Hikes page: search, similarity ranking, radius filter)
app.use('/api/trails', trailsRoutes);

// Protected: serve the app shell for logged-in users
app.get('/app', requireAuth, (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'app.html'));
});

// Who am I? (used by frontend to check session)
app.get('/api/me', requireAuth, (req, res) => {
  res.json({ username: req.user.username, email: req.user.email });
});

// Public client config (the Maps JS API key is a client-side key,
// meant to be restricted by HTTP referrer in the Google Cloud console)
app.get('/api/config', (_req, res) => {
  res.json({ mapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '' });
});

module.exports = app;
