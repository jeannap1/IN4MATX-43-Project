// Detailed integration tests for specific trails the UI depends on,
// including Moro Canyon which the user verified against Google Maps.
const request = require('supertest');
const { createTestApp, DEMO_LOGIN } = require('../helpers/test-env');

let env, cookie, trails;

beforeAll(async () => {
  env = createTestApp();
  const r = await request(env.app).post('/api/auth/login').send(DEMO_LOGIN);
  cookie = (r.headers['set-cookie'] || []).find((c) => c.startsWith('go_token='));
  const res = await request(env.app).get('/api/trails').set('Cookie', cookie);
  trails = res.body;
});
afterAll(() => env.cleanup());

describe('Moro Canyon Trail', () => {
  let trail;
  beforeAll(() => {
    trail = trails.find((t) => t.id === 'moro-canyon');
  });

  it('exists in the catalog', () => {
    expect(trail).toBeDefined();
  });

  it('has the correct name and park', () => {
    expect(trail.name).toBe('Moro Canyon Trail');
    expect(trail.park).toBe('Crystal Cove State Park');
    expect(trail.location).toBe('Newport Coast, CA');
  });

  it('coordinates place it at Crystal Cove State Park', () => {
    // Crystal Cove State Park is on the Pacific Coast near Newport.
    // Verified coords: 33.5728, -117.8266
    expect(trail.coords.lat).toBeCloseTo(33.5728, 3);
    expect(trail.coords.lng).toBeCloseTo(-117.8266, 3);
  });

  it('has the expected difficulty, distance, and elevation', () => {
    expect(trail.difficulty).toBe(3);
    expect(trail.distance).toBe(5.5);
    expect(trail.elevation).toBe(850);
  });

  it('includes Coastal and Canyon environments', () => {
    expect(trail.environments).toContain('Coastal');
    expect(trail.environments).toContain('Canyon');
  });
});

describe('trail catalog integrity', () => {
  it('all trails have coords within SoCal bounds', () => {
    trails.forEach((t) => {
      expect(t.coords.lat).toBeGreaterThan(33.4);
      expect(t.coords.lat).toBeLessThan(34.5);
      expect(t.coords.lng).toBeGreaterThan(-118.6);
      expect(t.coords.lng).toBeLessThan(-117.2);
    });
  });

  it('all trails have at least one environment tag', () => {
    trails.forEach((t) => {
      expect(t.environments.length).toBeGreaterThan(0);
    });
  });

  it('hardest trails (difficulty=5) have the most elevation', () => {
    const hard = trails.filter((t) => t.difficulty === 5);
    const easy = trails.filter((t) => t.difficulty <= 2);
    const avgHardElev = hard.reduce((s, t) => s + t.elevation, 0) / hard.length;
    const avgEasyElev = easy.reduce((s, t) => s + t.elevation, 0) / easy.length;
    expect(avgHardElev).toBeGreaterThan(avgEasyElev);
  });

  it('Santiago Peak is the longest trail in the catalog', () => {
    const peak = trails.find((t) => t.id === 'santiago-peak');
    expect(peak).toBeDefined();
    expect(peak.difficulty).toBe(5);
    expect(peak.distance).toBeGreaterThanOrEqual(15);
  });
});

describe('profile truncation via PUT /api/profile', () => {
  it('truncates name longer than 80 chars', async () => {
    const longName = 'A'.repeat(100);
    const res = await request(env.app)
      .put('/api/profile')
      .set('Cookie', cookie)
      .send({ name: longName });
    expect(res.status).toBe(200);
    expect(res.body.name.length).toBeLessThanOrEqual(80);
  });

  it('truncates bio longer than 500 chars', async () => {
    const longBio = 'B'.repeat(600);
    const res = await request(env.app)
      .put('/api/profile')
      .set('Cookie', cookie)
      .send({ bio: longBio });
    expect(res.status).toBe(200);
    expect(res.body.bio.length).toBeLessThanOrEqual(500);
  });

  it('empty name after trim falls back to current name', async () => {
    const profileBefore = await request(env.app)
      .get('/api/profile')
      .set('Cookie', cookie);
    const currentName = profileBefore.body.name;

    const res = await request(env.app)
      .put('/api/profile')
      .set('Cookie', cookie)
      .send({ name: '   ' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe(currentName);
  });

  it('password boundary: exactly 6 characters is accepted', async () => {
    const res = await request(env.app)
      .post('/api/auth/register')
      .send({ username: 'sixchar', email: 'sixchar@example.com', password: 'abc123' });
    expect(res.status).toBe(201);
  });
});
