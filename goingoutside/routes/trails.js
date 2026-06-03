const express = require('express');
const router = express.Router();
const store = require('../data/store');
const { requireAuth } = require('../middleware/auth');

// GET /api/trails — the seeded real-world trail catalog used by the Hikes page.
router.get('/', requireAuth, (_req, res) => {
  res.json(store.getTrails());
});

module.exports = router;
