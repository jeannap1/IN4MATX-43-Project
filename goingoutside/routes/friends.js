const express = require('express');
const router = express.Router();
const store = require('../data/store');
const { requireAuth } = require('../middleware/auth');

// GET /api/friends — the seeded friend profiles (map pins + messages)
router.get('/', requireAuth, (_req, res) => {
  res.json(store.getFriends());
});

module.exports = router;
