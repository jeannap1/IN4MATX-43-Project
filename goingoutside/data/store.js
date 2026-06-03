// Tiny JSON-file-backed store for users + profiles.
// Everything lives in data/db.json so the premade account and any profile
// edits survive server restarts. Not a real DB — fine for this project.
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

// Paths default to the in-repo locations but can be overridden via env vars so
// the integration test suite can point at a throwaway temp directory.
/* v8 ignore next 3 */
const DB_PATH = process.env.GO_DB_PATH || path.join(__dirname, 'db.json');
// Profile images live here as real files and are served at /uploads/<file>.
const UPLOADS_DIR = process.env.GO_UPLOADS_DIR || path.join(__dirname, '..', 'public', 'uploads');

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
      location: 'Irvine, CA',
      bio: 'Love hiking trails around Orange County!',
      lastMessage: 'Hike at 3 tmr?',
      coords: { lat: 33.6889, lng: -117.7686 },
      interests: { difficulty: 2, distance: 5, pace: 2.4,
        environments: ['Coastal', 'Forest'], views: ['Sunsets', 'Tide pools'] } },
    { id: 'river', name: 'River Novin', initials: 'RN', photo: '/uploads/river.jpg',
      location: 'Costa Mesa, CA',
      bio: 'Trail runner and weekend hiker. Always up for an adventure!',
      lastMessage: 'That works! Irvine Trail sounds good',
      coords: { lat: 33.6695, lng: -117.8420 },
      interests: { difficulty: 4, distance: 14, pace: 3.6,
        environments: ['Mountain', 'Desert'], views: ['Summit panoramas'] } },
    { id: 'trisha', name: 'Trisha Paytas', initials: 'TP', photo: '/uploads/trisha.jpg',
      location: 'Newport Beach, CA',
      bio: "Hello! I love to hike so please don't hesitate to connect with me! I can sing while we hike.",
      coords: { lat: 33.7150, lng: -117.7680 },
      interests: { difficulty: 2, distance: 4, pace: 2.2,
        environments: ['Coastal'], views: ['Wildflowers', 'Ocean overlooks'] } },
    { id: 'henry', name: 'Henry King', initials: 'HK', photo: '/uploads/henry.jpg',
      location: 'Irvine, CA',
      bio: "Hiking enthusiast from Irvine. Let's hit the trails together!",
      coords: { lat: 33.6660, lng: -117.7790 },
      interests: { difficulty: 3, distance: 9, pace: 3.0,
        environments: ['Forest', 'Mountain'], views: ['Waterfalls'] } },
    { id: 'alex', name: 'Alex Miller', initials: 'AM', photo: '/uploads/alex.jpg',
      location: 'Laguna Beach, CA',
      bio: 'Weekend warrior. Crystal Cove is my favorite spot.',
      interests: { difficulty: 3, distance: 7, pace: 2.8,
        environments: ['Coastal', 'Canyon'], views: ['Sunset ridges'] } },
    { id: 'pete', name: 'Pete Teller', initials: 'PT', photo: '/uploads/pete.jpg',
      location: 'Tustin, CA',
      bio: 'Nature photographer and hiker. Come hike with me!',
      interests: { difficulty: 4, distance: 11, pace: 2.6,
        environments: ['Forest', 'Alpine'], views: ['Wildlife', 'Reflections'] } },
    { id: 'raymond', name: 'Raymond Klefstad', initials: 'RK', photo: '/uploads/klefstad.png',
      location: 'Irvine, CA',
      bio: 'My C++ programs are fast, but I hike even faster. Someday, I hope to be a world class smoker.',
      lastMessage: 'I don\'t want to proctor today\'s quiz, there\'s too many cheaters to expel. Pull the fire alarm and meet me in SSLH 1200 at 12:30 PM this Thursday so we can go hiking!',
      coords: { lat: 33.6440, lng: -117.8420 },
      interests: { difficulty: 3, distance: 8, pace: 2.7,
        environments: ['Forest', 'Foothills'], views: ['Overlooks'] } },
    { id: 'hang', name: 'Hang Du', initials: 'HD', photo: '/uploads/du.png',
      location: 'Irvine, CA',
      bio: 'I was the one who played the erhu when Oogway floated into the sky. Message me if you want to go hiking in the mountains!',
      coords: { lat: 33.6810, lng: -117.7950 },
      interests: { difficulty: 4, distance: 12, pace: 3.3,
        environments: ['Mountain', 'Ridgeline'], views: ['Sunrise summits'] } },
    { id: 'tung', name: 'Tung Tung Tung Sahur', initials: 'TT', photo: '/uploads/ttts.png',
      location: 'Irvine, CA',
      bio: 'Tung Tung Tung Tung Tung Tung Tung Tung Tung Tung Sahurrrrrrrrrrrr.',
      coords: { lat: 33.7000, lng: -117.7450 },
      interests: { difficulty: 2, distance: 6, pace: 2.5,
        environments: ['Canyon', 'Coastal'], views: ['Lookout points', 'Trees'] } },
  ];
}

// Real hiking trails — mostly Orange County / Cleveland NF, with a handful of
// SoCal classics farther out. Coordinates point at the actual trailhead so the
// distance-from-user filter on the Hikes page is meaningful. Tags reuse the
// same environment/view vocabulary as profile preferences so similarity scoring
// is just set overlap.
function seedTrails() {
  return [
    { id: 'quail-hill-loop', name: 'Quail Hill Loop Trail', park: 'Irvine Open Space', location: 'Irvine, CA',
      coords: { lat: 33.6595, lng: -117.7795 },
      difficulty: 2, distance: 1.8, elevation: 200,
      environments: ['Foothills', 'Coastal'], views: ['Wildflowers', 'Lookout points'],
      description: 'Easy rolling loop through coastal sage scrub with wide views of the Irvine basin.' },
    { id: 'bommer-canyon', name: 'Bommer Canyon Loop', park: 'City of Irvine Open Space', location: 'Irvine, CA',
      coords: { lat: 33.6376, lng: -117.7780 },
      difficulty: 3, distance: 4.5, elevation: 600,
      environments: ['Canyon', 'Foothills'], views: ['Overlooks', 'Wildflowers'],
      description: 'Old cattle camp turned trail network winding through Bommer Canyon.' },
    { id: 'turtle-rock-nature', name: 'Turtle Rock Nature Loop', park: 'Turtle Rock Nature Center', location: 'Irvine, CA',
      coords: { lat: 33.6411, lng: -117.8133 },
      difficulty: 1, distance: 1.5, elevation: 100,
      environments: ['Foothills'], views: ['Trees', 'Lookout points'],
      description: 'Short interpretive loop, kid-friendly with native plant signage.' },
    { id: 'peters-canyon', name: 'Peters Canyon Reservoir Loop', park: 'Peters Canyon Regional Park', location: 'Orange, CA',
      coords: { lat: 33.7833, lng: -117.7689 },
      difficulty: 2, distance: 5.0, elevation: 400,
      environments: ['Foothills'], views: ['Wildlife', 'Reflections'],
      description: 'Reservoir-side fire roads popular with runners and birdwatchers.' },
    { id: 'top-of-the-world-laguna', name: 'Top of the World via Park Ave', park: 'Aliso & Wood Canyons', location: 'Laguna Beach, CA',
      coords: { lat: 33.5550, lng: -117.7642 },
      difficulty: 4, distance: 6.3, elevation: 1100,
      environments: ['Coastal', 'Ridgeline'], views: ['Summit panoramas', 'Ocean overlooks'],
      description: 'Steep ridge climb to a 1000-ft viewpoint over the Laguna coastline.' },
    { id: 'moro-canyon', name: 'Moro Canyon Trail', park: 'Crystal Cove State Park', location: 'Newport Coast, CA',
      coords: { lat: 33.5728, lng: -117.8266 },
      difficulty: 3, distance: 5.5, elevation: 850,
      environments: ['Coastal', 'Canyon'], views: ['Ocean overlooks', 'Wildflowers'],
      description: 'Shaded canyon hike that opens to coastal ridge with ocean views.' },
    { id: 'reef-point-pelican', name: 'Reef Point to Pelican Point', park: 'Crystal Cove State Park', location: 'Newport Coast, CA',
      coords: { lat: 33.5750, lng: -117.8333 },
      difficulty: 1, distance: 2.2, elevation: 50,
      environments: ['Coastal'], views: ['Tide pools', 'Ocean overlooks', 'Sunsets'],
      description: 'Flat coastal bluff path with stairs down to tide pools.' },
    { id: 'cholla-loop', name: 'Cholla Trail Loop', park: 'Aliso & Wood Canyons Wilderness', location: 'Aliso Viejo, CA',
      coords: { lat: 33.5688, lng: -117.7252 },
      difficulty: 3, distance: 5.2, elevation: 700,
      environments: ['Canyon', 'Foothills'], views: ['Overlooks', 'Wildlife'],
      description: 'Sun-exposed climb up Cholla with cactus and broad canyon views.' },
    { id: 'west-ridge-aliso', name: 'West Ridge to Top of the World', park: 'Aliso & Wood Canyons Wilderness', location: 'Aliso Viejo, CA',
      coords: { lat: 33.5670, lng: -117.7280 },
      difficulty: 4, distance: 8.0, elevation: 1250,
      environments: ['Ridgeline', 'Coastal'], views: ['Summit panoramas', 'Ocean overlooks', 'Sunset ridges'],
      description: 'Long ridge traverse with continuous panoramas to Catalina on a clear day.' },
    { id: 'holy-jim-falls', name: 'Holy Jim Falls Trail', park: 'Cleveland National Forest', location: 'Trabuco Canyon, CA',
      coords: { lat: 33.6919, lng: -117.5169 },
      difficulty: 3, distance: 2.8, elevation: 700,
      environments: ['Forest', 'Canyon'], views: ['Waterfalls'],
      description: 'Shady creek crossings ending at a 20-ft waterfall in Trabuco Canyon.' },
    { id: 'santiago-peak', name: 'Santiago Peak via Holy Jim', park: 'Cleveland National Forest', location: 'Trabuco Canyon, CA',
      coords: { lat: 33.6919, lng: -117.5169 },
      difficulty: 5, distance: 16.0, elevation: 4000,
      environments: ['Mountain', 'Forest', 'Ridgeline'], views: ['Summit panoramas', 'Sunrise summits'],
      description: 'OC\'s highest peak at 5687 ft — a serious all-day climb.' },
    { id: 'black-star-falls', name: 'Black Star Canyon Falls', park: 'Cleveland National Forest', location: 'Silverado, CA',
      coords: { lat: 33.7950, lng: -117.6753 },
      difficulty: 3, distance: 6.5, elevation: 750,
      environments: ['Canyon', 'Forest'], views: ['Waterfalls', 'Wildflowers'],
      description: 'Rocky creek-bed scramble to a seasonal 50-ft falls.' },
    { id: 'red-rock-canyon', name: 'Red Rock Canyon Loop', park: 'Whiting Ranch Wilderness Park', location: 'Foothill Ranch, CA',
      coords: { lat: 33.6852, lng: -117.6541 },
      difficulty: 3, distance: 4.8, elevation: 650,
      environments: ['Canyon', 'Foothills'], views: ['Overlooks', 'Wildflowers'],
      description: 'Slot-canyon walls of red sandstone tucked behind the foothills.' },
    { id: 'laurel-canyon-laguna', name: 'Laurel Canyon Trail', park: 'Laguna Coast Wilderness Park', location: 'Laguna Beach, CA',
      coords: { lat: 33.5841, lng: -117.7917 },
      difficulty: 3, distance: 3.5, elevation: 700,
      environments: ['Canyon', 'Coastal'], views: ['Wildflowers', 'Ocean overlooks'],
      description: 'Quick climb out of the canyon to a ridge with ocean glimpses.' },
    { id: 'dilley-preserve', name: 'James Dilley Preserve Loop', park: 'Laguna Coast Wilderness Park', location: 'Laguna Beach, CA',
      coords: { lat: 33.5938, lng: -117.7558 },
      difficulty: 2, distance: 2.5, elevation: 300,
      environments: ['Foothills'], views: ['Reflections', 'Wildlife'],
      description: 'Gentle loop around a vernal pool — best in late winter and spring.' },
    { id: 'san-juan-loop', name: 'San Juan Loop Trail', park: 'Cleveland National Forest', location: 'Lake Elsinore, CA',
      coords: { lat: 33.5764, lng: -117.4406 },
      difficulty: 2, distance: 2.1, elevation: 350,
      environments: ['Forest', 'Canyon'], views: ['Waterfalls', 'Trees'],
      description: 'Short shaded loop with seasonal cascades along Long Canyon Creek.' },
    { id: 'sitton-peak', name: 'Bear Canyon to Sitton Peak', park: 'Cleveland National Forest', location: 'Lake Elsinore, CA',
      coords: { lat: 33.5419, lng: -117.4978 },
      difficulty: 5, distance: 9.6, elevation: 2200,
      environments: ['Mountain', 'Forest', 'Ridgeline'], views: ['Summit panoramas', 'Sunrise summits'],
      description: 'Long ridge climb to a 3273-ft summit with a 360-degree view.' },
    { id: 'bell-canyon-caspers', name: 'Bell Canyon Trail', park: 'Caspers Wilderness Park', location: 'San Juan Capistrano, CA',
      coords: { lat: 33.5683, lng: -117.5511 },
      difficulty: 2, distance: 4.0, elevation: 350,
      environments: ['Canyon', 'Foothills'], views: ['Wildlife', 'Trees'],
      description: 'Easy oak-shaded canyon trail with frequent deer and hawk sightings.' },
    { id: 'trabuco-canyon-trail', name: 'Trabuco Canyon Trail', park: 'Cleveland National Forest', location: 'Trabuco Canyon, CA',
      coords: { lat: 33.6839, lng: -117.5611 },
      difficulty: 4, distance: 7.0, elevation: 1800,
      environments: ['Forest', 'Canyon', 'Mountain'], views: ['Waterfalls', 'Trees'],
      description: 'Rocky 4WD road up Trabuco Canyon into the Santa Ana mountains.' },
    { id: 'oneill-loop', name: "O'Neill Regional Park Loop", park: "O'Neill Regional Park", location: 'Trabuco Canyon, CA',
      coords: { lat: 33.6633, lng: -117.6464 },
      difficulty: 2, distance: 3.2, elevation: 300,
      environments: ['Forest', 'Foothills'], views: ['Trees', 'Wildlife'],
      description: 'Oak-and-sycamore loop suitable for families and trail running.' },
    { id: 'back-bay-loop', name: 'Back Bay Loop', park: 'Upper Newport Bay Nature Preserve', location: 'Newport Beach, CA',
      coords: { lat: 33.6300, lng: -117.8855 },
      difficulty: 1, distance: 10.0, elevation: 100,
      environments: ['Coastal'], views: ['Wildlife', 'Reflections', 'Ocean overlooks'],
      description: 'Paved estuary loop popular with cyclists and bird photographers.' },
    { id: 'mile-square-park', name: 'Mile Square Park Trail', park: 'Mile Square Regional Park', location: 'Fountain Valley, CA',
      coords: { lat: 33.7186, lng: -117.9747 },
      difficulty: 1, distance: 2.8, elevation: 30,
      environments: ['Foothills'], views: ['Trees', 'Reflections'],
      description: 'Flat urban park perimeter — easy mileage on a busy day.' },
    { id: 'echo-mountain', name: 'Echo Mountain via Sam Merrill', park: 'Angeles National Forest', location: 'Altadena, CA',
      coords: { lat: 34.2050, lng: -118.1431 },
      difficulty: 4, distance: 5.4, elevation: 1400,
      environments: ['Mountain', 'Foothills'], views: ['Summit panoramas', 'Overlooks'],
      description: 'Switchbacks to the ruins of a 19th-century mountain resort.' },
    { id: 'eaton-canyon-falls', name: 'Eaton Canyon Falls', park: 'Eaton Canyon Natural Area', location: 'Pasadena, CA',
      coords: { lat: 34.1825, lng: -118.0964 },
      difficulty: 2, distance: 3.5, elevation: 400,
      environments: ['Canyon', 'Foothills'], views: ['Waterfalls'],
      description: 'Family-friendly trail to a 40-ft waterfall at the canyon\'s end.' },
    { id: 'mt-lee-hollywood', name: 'Hollywood Sign via Mt Lee', park: 'Griffith Park', location: 'Los Angeles, CA',
      coords: { lat: 34.1342, lng: -118.3215 },
      difficulty: 3, distance: 6.4, elevation: 1100,
      environments: ['Mountain', 'Foothills'], views: ['Summit panoramas', 'Lookout points'],
      description: 'Closest you can legally get to the back of the Hollywood sign.' },
    { id: 'runyon-canyon', name: 'Runyon Canyon Loop', park: 'Runyon Canyon Park', location: 'Los Angeles, CA',
      coords: { lat: 34.1066, lng: -118.3500 },
      difficulty: 3, distance: 3.2, elevation: 750,
      environments: ['Foothills'], views: ['Overlooks', 'Sunsets'],
      description: 'Iconic urban climb with skyline views from Inspiration Point.' },
    { id: 'switzer-falls', name: 'Switzer Falls', park: 'Angeles National Forest', location: 'La Cañada Flintridge, CA',
      coords: { lat: 34.2658, lng: -118.1492 },
      difficulty: 3, distance: 4.5, elevation: 700,
      environments: ['Forest', 'Canyon'], views: ['Waterfalls', 'Trees'],
      description: 'Creek-side descent past chapel ruins to a 50-ft waterfall.' },
    { id: 'mt-baldy', name: 'Mt Baldy via Devils Backbone', park: 'Angeles National Forest', location: 'Mt Baldy, CA',
      coords: { lat: 34.2891, lng: -117.6450 },
      difficulty: 5, distance: 11.0, elevation: 3900,
      environments: ['Alpine', 'Mountain', 'Ridgeline'], views: ['Summit panoramas', 'Sunrise summits'],
      description: 'SoCal classic: knife-edge ridge to a 10064-ft summit.' },
    { id: 'cucamonga-peak', name: 'Cucamonga Peak Trail', park: 'San Gabriel Mountains NM', location: 'Mt Baldy, CA',
      coords: { lat: 34.2192, lng: -117.5953 },
      difficulty: 5, distance: 11.4, elevation: 4300,
      environments: ['Alpine', 'Mountain', 'Forest'], views: ['Summit panoramas', 'Sunrise summits'],
      description: 'Steep climb out of Icehouse Saddle to a wilderness peak.' },
    { id: 'devils-punchbowl', name: "Devil's Punchbowl Loop", park: "Devil's Punchbowl Natural Area", location: 'Pearblossom, CA',
      coords: { lat: 34.4144, lng: -117.8536 },
      difficulty: 2, distance: 1.0, elevation: 300,
      environments: ['Desert', 'Canyon'], views: ['Overlooks', 'Reflections'],
      description: 'Short loop into a high-desert sandstone bowl on the San Andreas Fault.' },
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

let db = { users: [], profiles: {}, friends: [], trails: [] };

function load() {
  try {
    db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch {
    db = { users: [], profiles: {}, friends: [], trails: [] };
  }
  /* v8 ignore next 2 */
  if (!Array.isArray(db.users)) db.users = [];
  if (!db.profiles || typeof db.profiles !== 'object') db.profiles = {};
  seedDemo();
}

function save() {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function seedDemo() {
  let changed = false;
  /* v8 ignore next */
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
  /* v8 ignore next */
  if (!Array.isArray(db.friends)) db.friends = [];
  // seedFriends() is the source of truth for friends: keep db.json in sync with
  // it on every startup (adds, field updates, and removals all happen here), so
  // editing store.js is enough — no manual re-seed needed. Writes only on change.
  const seeded = seedFriends();
  if (JSON.stringify(db.friends) !== JSON.stringify(seeded)) {
    db.friends = seeded;
    changed = true;
  }
  /* v8 ignore next */
  if (!Array.isArray(db.trails)) db.trails = [];
  // Same source-of-truth pattern for trails: editing seedTrails() in this file
  // re-syncs db.json on next startup.
  const seededTrails = seedTrails();
  if (JSON.stringify(db.trails) !== JSON.stringify(seededTrails)) {
    db.trails = seededTrails;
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
  getTrails: () => db.trails,
};
