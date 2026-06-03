// Unit tests for the user-facing store functions: findUser, addUser,
// getProfile fallback, and password storage safety.
const fs = require('fs');
const path = require('path');
const os = require('os');

let tmp, store;

beforeAll(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'go-store-user-'));
  process.env.GO_DB_PATH = path.join(tmp, 'db.json');
  process.env.GO_UPLOADS_DIR = path.join(tmp, 'uploads');
  fs.mkdirSync(process.env.GO_UPLOADS_DIR, { recursive: true });
  store = require('../../data/store.js');
});

afterAll(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe('store.findUser', () => {
  it('finds the demo user by username', () => {
    const u = store.findUser('demo');
    expect(u).toBeDefined();
    expect(u.username).toBe('demo');
  });

  it('finds the demo user by email', () => {
    const u = store.findUser('demo@goingoutside.app');
    expect(u).toBeDefined();
    expect(u.email).toBe('demo@goingoutside.app');
  });

  it('returns undefined for unknown username', () => {
    expect(store.findUser('ghostuser')).toBeUndefined();
  });

  it('returns undefined for unknown email', () => {
    expect(store.findUser('nobody@example.com')).toBeUndefined();
  });

  it('demo password is stored as a bcrypt hash, not plaintext', () => {
    const u = store.findUser('demo');
    expect(u.passwordHash).toMatch(/^\$2[aby]\$.{56}$/);
    expect(u.passwordHash).not.toBe('outside123');
  });
});

describe('store.addUser + findUser round-trip', () => {
  it('persists a new user and makes it findable by username and email', () => {
    store.addUser({ username: 'tester', email: 'tester@example.com', passwordHash: 'fakehash' });
    expect(store.findUser('tester')).toBeDefined();
    expect(store.findUser('tester@example.com')).toBeDefined();
  });

  it('addUser creates a default profile for the new user', () => {
    store.addUser({ username: 'tester2', email: 'tester2@example.com', passwordHash: 'fakehash' });
    const profile = store.getProfile('tester2@example.com');
    expect(profile).toBeDefined();
    expect(profile.interests.difficulty).toBe(3);
    expect(Array.isArray(profile.interests.environments)).toBe(true);
  });

  it('newly added user persists to disk', () => {
    store.addUser({ username: 'diskcheck', email: 'disk@example.com', passwordHash: 'x' });
    const raw = JSON.parse(fs.readFileSync(process.env.GO_DB_PATH, 'utf8'));
    expect(raw.users.some((u) => u.email === 'disk@example.com')).toBe(true);
  });
});

describe('store.getProfile', () => {
  it('returns a default profile for an unknown email', () => {
    const profile = store.getProfile('unknown@example.com');
    expect(profile).toBeDefined();
    expect(profile.interests.difficulty).toBe(3);
    expect(profile.interests.distance).toBe(8);
  });

  it('default profile has all required interest fields', () => {
    const profile = store.getProfile('new@example.com');
    expect(typeof profile.interests.difficulty).toBe('number');
    expect(typeof profile.interests.distance).toBe('number');
    expect(typeof profile.interests.pace).toBe('number');
    expect(Array.isArray(profile.interests.environments)).toBe(true);
    expect(Array.isArray(profile.interests.views)).toBe(true);
  });
});
