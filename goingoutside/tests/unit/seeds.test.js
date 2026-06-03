// Sanity checks on the seeded friend + trail catalogs in data/store.js. These
// catch typos in coords, malformed entries, and IDs that drift out of the
// preset-friend set.
// Require directly so we read the seed functions without booting the app.
// store.js calls load() at import time which writes db.json — point that at
// a throwaway path so the real one isn't touched.
const path = require('path');
const fs = require('fs');
const os = require('os');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'go-seeds-'));
process.env.GO_DB_PATH = path.join(tmp, 'db.json');
process.env.GO_UPLOADS_DIR = path.join(tmp, 'uploads');
fs.mkdirSync(process.env.GO_UPLOADS_DIR, { recursive: true });

const store = require('../../data/store.js');

const friends = store.getFriends();
const trails = store.getTrails();

describe('friends seed', () => {
  it('has 9 friend profiles', () => {
    expect(friends).toHaveLength(9);
  });

  it('every friend has the required fields', () => {
    friends.forEach((f) => {
      expect(typeof f.id).toBe('string');
      expect(f.name).toBeTruthy();
      expect(f.initials).toMatch(/^[A-Z]{2}$/);
      expect(f.photo).toMatch(/^\/uploads\/.+\.(png|jpe?g)$/i);
      expect(f.location).toMatch(/, [A-Z]{2}$/);
      expect(f.bio).toBeTruthy();
      expect(f.interests).toBeDefined();
    });
  });

  it('ids are unique', () => {
    const ids = friends.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('preset friend ids exist in the seed', () => {
    const ids = new Set(friends.map((f) => f.id));
    ['hang', 'raymond', 'tung'].forEach((id) => expect(ids.has(id)).toBe(true));
  });

  it('seeded coords are plausibly in SoCal (no typos)', () => {
    friends
      .filter((f) => f.coords)
      .forEach((f) => {
        expect(f.coords.lat).toBeGreaterThan(33);
        expect(f.coords.lat).toBeLessThan(35);
        expect(f.coords.lng).toBeLessThan(-117);
        expect(f.coords.lng).toBeGreaterThan(-119);
      });
  });
});

describe('trails seed', () => {
  it('has at least 30 trails', () => {
    expect(trails.length).toBeGreaterThanOrEqual(30);
  });

  it('every trail has the required fields', () => {
    trails.forEach((t) => {
      expect(typeof t.id).toBe('string');
      expect(t.name).toBeTruthy();
      expect(t.park).toBeTruthy();
      expect(t.location).toMatch(/, [A-Z]{2}$/);
      expect(t.coords).toEqual(expect.objectContaining({
        lat: expect.any(Number), lng: expect.any(Number),
      }));
      expect(t.difficulty).toBeGreaterThanOrEqual(1);
      expect(t.difficulty).toBeLessThanOrEqual(5);
      expect(t.distance).toBeGreaterThan(0);
      expect(t.elevation).toBeGreaterThanOrEqual(0);
      expect(Array.isArray(t.environments)).toBe(true);
      expect(Array.isArray(t.views)).toBe(true);
      expect(t.description).toBeTruthy();
    });
  });

  it('trail ids are unique', () => {
    const ids = trails.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('coords look like SoCal trailheads (sanity bounds)', () => {
    trails.forEach((t) => {
      expect(t.coords.lat).toBeGreaterThan(33.4);
      expect(t.coords.lat).toBeLessThan(34.5);
      expect(t.coords.lng).toBeLessThan(-117.2);
      expect(t.coords.lng).toBeGreaterThan(-118.6);
    });
  });

  it('difficulty distribution covers easy through expert', () => {
    const ds = new Set(trails.map((t) => t.difficulty));
    [1, 2, 3, 4, 5].forEach((d) => expect(ds.has(d)).toBe(true));
  });

  it('environment tags use a closed vocabulary', () => {
    const allowed = new Set([
      'Forest', 'Mountain', 'Coastal', 'Canyon',
      'Desert', 'Alpine', 'Foothills', 'Ridgeline',
    ]);
    trails.forEach((t) => {
      t.environments.forEach((e) => {
        expect(allowed.has(e), `unknown env tag "${e}" on ${t.id}`).toBe(true);
      });
    });
  });
});
