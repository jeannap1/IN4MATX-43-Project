const request = require('supertest');
const { createTestApp, DEMO_LOGIN } = require('../helpers/test-env');

let env;
let cookie;

beforeAll(async () => {
  env = createTestApp();
  const r = await request(env.app).post('/api/auth/login').send(DEMO_LOGIN);
  cookie = (r.headers['set-cookie'] || []).find((c) => c.startsWith('go_token='));
});
afterAll(() => env.cleanup());

describe('GET /api/trails', () => {
  it('401 without cookie', async () => {
    const res = await request(env.app).get('/api/trails');
    expect(res.status).toBe(401);
  });

  it('returns 30+ trails with the full schema', async () => {
    const res = await request(env.app).get('/api/trails').set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThanOrEqual(30);
    res.body.forEach((t) => {
      expect(t).toEqual(expect.objectContaining({
        id: expect.any(String),
        name: expect.any(String),
        park: expect.any(String),
        location: expect.any(String),
        coords: expect.objectContaining({ lat: expect.any(Number), lng: expect.any(Number) }),
        difficulty: expect.any(Number),
        distance: expect.any(Number),
        elevation: expect.any(Number),
        environments: expect.any(Array),
        views: expect.any(Array),
        description: expect.any(String),
      }));
      expect(t.difficulty).toBeGreaterThanOrEqual(1);
      expect(t.difficulty).toBeLessThanOrEqual(5);
    });
  });

  it('contains the known anchor trails for E2E tests to find by name', async () => {
    const res = await request(env.app).get('/api/trails').set('Cookie', cookie);
    const names = new Set(res.body.map((t) => t.name));
    expect(names.has('Quail Hill Loop Trail')).toBe(true);
    expect(names.has('Holy Jim Falls Trail')).toBe(true);
    expect(names.has('Mt Baldy via Devils Backbone')).toBe(true);
  });
});
