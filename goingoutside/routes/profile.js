const express = require('express');
const router = express.Router();
const store = require('../data/store');
const { requireAuth } = require('../middleware/auth');

const { num, str, tags } = require('./_validators');

// GET /api/profile — the logged-in user's profile
router.get('/', requireAuth, (req, res) => {
  res.json(store.getProfile(req.user.email));
});

// POST /api/profile/photo — upload a new profile image.
// Body: { dataUrl }. The image is written to public/uploads/ as a real file
// (so it lands in the repo) and the profile stores the /uploads/<file> path.
router.post('/photo', requireAuth, (req, res) => {
  const newPath = store.savePhotoFile(req.user.email, (req.body || {}).dataUrl);
  if (!newPath) return res.status(400).json({ error: 'Unsupported image format.' });
  const profile = store.getProfile(req.user.email);
  store.removePhotoFile(profile.photo); // delete the previous upload, if any
  profile.photo = newPath;
  store.saveProfile(req.user.email, profile);
  res.json({ photo: newPath });
});

// DELETE /api/profile/photo — remove the current photo (back to initials)
router.delete('/photo', requireAuth, (req, res) => {
  const profile = store.getProfile(req.user.email);
  store.removePhotoFile(profile.photo);
  profile.photo = '';
  store.saveProfile(req.user.email, profile);
  res.json({ photo: '' });
});

// PUT /api/profile — update it (email stays tied to the account)
router.put('/', requireAuth, (req, res) => {
  const cur = store.getProfile(req.user.email);
  const b = req.body || {};
  const bi = b.interests || {};
  const ci = cur.interests;

  const updated = {
    name: str(b.name, 80, cur.name) || cur.name,
    email: req.user.email,
    location: str(b.location, 120, cur.location),
    bio: str(b.bio, 500, cur.bio),
    photo: typeof b.photo === 'string' ? b.photo : cur.photo,
    interests: {
      difficulty: num(bi.difficulty, 1, 5, ci.difficulty),
      distance: num(bi.distance, 1, 50, ci.distance),
      pace: num(bi.pace, 0.5, 6, ci.pace),
      environments: tags(bi.environments, ci.environments),
      views: tags(bi.views, ci.views),
    },
  };

  res.json(store.saveProfile(req.user.email, updated));
});

module.exports = router;
