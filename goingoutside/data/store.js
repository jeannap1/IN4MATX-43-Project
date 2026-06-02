// Tiny JSON-file-backed store for users + profiles.
// Everything lives in data/db.json so the premade account and any profile
// edits survive server restarts. Not a real DB — fine for this project.
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'db.json');
// Profile images live here as real files and are served at /uploads/<file>.
const UPLOADS_DIR = path.join(__dirname, '..', 'public', 'uploads');

// Auto-generated demo account. Log in with these on the sign-in screen.
const DEMO = {
  username: 'demo',
  email: 'demo@goingoutside.app',
  password: 'outside123', // plaintext is only used once to seed the hash
};

// Friends shown on the map and in messages. Their photos are local files
// in public/uploads/ so they ship with the repo.
function seedFriends() {
  return [
    { id: 'abby', name: 'Abby Sing', initials: 'AB', photo: '/uploads/abby.jpg',
      location: 'Irvine, CA', mutual: false,
      bio: 'Love hiking trails around Orange County!',
      lastMessage: 'Hike at 3 tmr?',
      coords: { lat: 33.6889, lng: -117.7686 },
      interests: { difficulty: 2, distance: 5, pace: 2.4,
        environments: ['Coastal', 'Forest'], views: ['Sunsets', 'Tide pools'] } },
    { id: 'river', name: 'River Novin', initials: 'RN', photo: '/uploads/river.jpg',
      location: 'Costa Mesa, CA', mutual: true,
      bio: 'Trail runner and weekend hiker. Always up for an adventure!',
      lastMessage: 'That works! Irvine Trail sounds good',
      coords: { lat: 33.6695, lng: -117.8420 },
      interests: { difficulty: 4, distance: 14, pace: 3.6,
        environments: ['Mountain', 'Desert'], views: ['Summit panoramas'] } },
    { id: 'trisha', name: 'Trisha Paytas', initials: 'TP', photo: '/uploads/trisha.jpg',
      location: 'Newport Beach, CA', mutual: true,
      bio: "Hello! I love to hike so please don't hesitate to connect with me! I can sing while we hike.",
      coords: { lat: 33.7150, lng: -117.7680 },
      interests: { difficulty: 2, distance: 4, pace: 2.2,
        environments: ['Coastal'], views: ['Wildflowers', 'Ocean overlooks'] } },
    { id: 'henry', name: 'Henry King', initials: 'HK', photo: '/uploads/henry.jpg',
      location: 'Irvine, CA', mutual: false,
      bio: "Hiking enthusiast from Irvine. Let's hit the trails together!",
      coords: { lat: 33.6660, lng: -117.7790 },
      interests: { difficulty: 3, distance: 9, pace: 3.0,
        environments: ['Forest', 'Mountain'], views: ['Waterfalls'] } },
    { id: 'alex', name: 'Alex Miller', initials: 'AM', photo: '/uploads/alex.jpg',
      location: 'Laguna Beach, CA', mutual: true,
      bio: 'Weekend warrior. Crystal Cove is my favorite spot.',
      interests: { difficulty: 3, distance: 7, pace: 2.8,
        environments: ['Coastal', 'Canyon'], views: ['Sunset ridges'] } },
    { id: 'pete', name: 'Pete Teller', initials: 'PT', photo: '/uploads/pete.jpg',
      location: 'Tustin, CA', mutual: false,
      bio: 'Nature photographer and hiker. Come hike with me!',
      interests: { difficulty: 4, distance: 11, pace: 2.6,
        environments: ['Forest', 'Alpine'], views: ['Wildlife', 'Reflections'] } },
    { id: 'raymond', name: 'Raymond Klefstad', initials: 'RK', photo: '/uploads/klefstad.png',
      location: 'Irvine, CA', mutual: true,
      bio: 'My C++ programs are fast, but I hike even faster. Someday, I hope to be a world class smoker.',
      lastMessage: 'I don\'t want to proctor today\'s quiz, there\'s too many cheaters to expel. Pull the fire alarm and meet me in SSLH 1200 at 12:30 PM this Thursday so we can go hiking!',
      coords: { lat: 33.6440, lng: -117.8420 },
      interests: { difficulty: 3, distance: 8, pace: 2.7,
        environments: ['Forest', 'Foothills'], views: ['Overlooks'] } },
    { id: 'hang', name: 'Hang Du', initials: 'HD', photo: '/uploads/du.png',
      location: 'Irvine, CA', mutual: true,
      bio: 'I was the one who played the erhu when Oogway floated into the sky. Message me if you want to go hiking in the mountains!',
      coords: { lat: 33.6810, lng: -117.7950 },
      interests: { difficulty: 4, distance: 12, pace: 3.3,
        environments: ['Mountain', 'Ridgeline'], views: ['Sunrise summits'] } },
    { id: 'tung', name: 'Tung Tung Tung Sahur', initials: 'TT', photo: '/uploads/ttts.png',
      location: 'Irvine, CA', mutual: false,
      bio: 'Tung Tung Tung Tung Tung Tung Tung Tung Tung Tung Sahurrrrrrrrrrrr.',
      coords: { lat: 33.7000, lng: -117.7450 },
      interests: { difficulty: 2, distance: 6, pace: 2.5,
        environments: ['Canyon', 'Coastal'], views: ['Lookout points', 'Trees'] } },
  ];
}

function defaultProfile(email, name) {
  return {
    name: name || 'Jordan Rivers',
    email,
    location: 'Irvine, CA',
    bio: 'Weekend trail seeker who lives for sunrise summits and a slow coffee on the way down.',
    photo: '', // data URL; empty means "show initials"
    interests: {
      difficulty: 3, // 1 (easy) – 5 (expert)
      distance: 8, // preferred miles per hike
      pace: 2.8, // mph
      environments: ['Forest', 'Mountain', 'Coastal'], // addable tags
      views: ['Waterfalls', 'Sunset ridges'], // addable tags
    },
  };
}

let db = { users: [], profiles: {}, friends: [] };

function load() {
  try {
    db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch {
    db = { users: [], profiles: {}, friends: [] };
  }
  if (!Array.isArray(db.users)) db.users = [];
  if (!db.profiles || typeof db.profiles !== 'object') db.profiles = {};
  seedDemo();
}

function save() {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function seedDemo() {
  let changed = false;
  if (!db.users.find(u => u.username === DEMO.username || u.email === DEMO.email)) {
    db.users.push({
      username: DEMO.username,
      email: DEMO.email,
      passwordHash: bcrypt.hashSync(DEMO.password, 12),
    });
    changed = true;
  }
  if (!db.profiles[DEMO.email]) {
    db.profiles[DEMO.email] = defaultProfile(DEMO.email);
    changed = true;
  }
  if (!Array.isArray(db.friends)) db.friends = [];
  // seedFriends() is the source of truth for friends: keep db.json in sync with
  // it on every startup (adds, field updates, and removals all happen here), so
  // editing store.js is enough — no manual re-seed needed. Writes only on change.
  const seeded = seedFriends();
  if (JSON.stringify(db.friends) !== JSON.stringify(seeded)) {
    db.friends = seeded;
    changed = true;
  }
  if (changed) save();
}

// Decode a data URL, write it to public/uploads/ as a real file, and return
// the public path (/uploads/<file>). This is what makes website uploads land
// in the repo. Returns null if the data URL isn't a supported image.
function savePhotoFile(emailOrId, dataUrl) {
  const m = /^data:image\/(png|jpe?g|webp);base64,(.+)$/i.exec(dataUrl || '');
  if (!m) return null;
  const ext = m[1].toLowerCase() === 'jpeg' ? 'jpg' : m[1].toLowerCase();
  const safe = String(emailOrId).replace(/[^a-z0-9]/gi, '_').slice(0, 40);
  const file = `${safe}-${Date.now()}.${ext}`;
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOADS_DIR, file), Buffer.from(m[2], 'base64'));
  return `/uploads/${file}`;
}

// Remove a previously-uploaded file (never touches the seeded friend images).
function removePhotoFile(photoPath) {
  if (!photoPath || !photoPath.startsWith('/uploads/')) return;
  const file = path.basename(photoPath);
  // only delete user uploads (which carry a "-<timestamp>" suffix), not seeds
  if (!/-\d{10,}\.(png|jpe?g|webp)$/i.test(file)) return;
  try { fs.unlinkSync(path.join(UPLOADS_DIR, file)); } catch { /* already gone */ }
}

load();

module.exports = {
  DEMO,
  defaultProfile,
  savePhotoFile,
  removePhotoFile,
  findUser: id => db.users.find(u => u.email === id || u.username === id),
  addUser(user) {
    db.users.push(user);
    db.profiles[user.email] = defaultProfile(user.email, user.username);
    save();
    return user;
  },
  getProfile: email => db.profiles[email] || defaultProfile(email),
  saveProfile(email, profile) {
    db.profiles[email] = profile;
    save();
    return profile;
  },
  getFriends: () => db.friends,
};
