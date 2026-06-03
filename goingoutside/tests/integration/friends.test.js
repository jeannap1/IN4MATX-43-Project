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

describe('GET /api/friends', () => {
  it('401 without cookie', async () => {
    const res = await request(env.app).get('/api/friends');
    expect(res.status).toBe(401);
  });

  it('returns the 9 seeded friends with required fields', async () => {
    const res = await request(env.app).get('/api/friends').set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(9);
    res.body.forEach((f) => {
      expect(f).toEqual(expect.objectContaining({
        id: expect.any(String),
        name: expect.any(String),
        photo: expect.stringMatching(/^\/uploads\/.+/),
        location: expect.stringMatching(/, [A-Z]{2}$/),
        interests: expect.any(Object),
      }));
    });
  });

  it('includes the three preset friends', async () => {
    const res = await request(env.app).get('/api/friends').set('Cookie', cookie);
    const ids = new Set(res.body.map((f) => f.id));
    expect(ids.has('hang')).toBe(true);
    expect(ids.has('raymond')).toBe(true);
    expect(ids.has('tung')).toBe(true);
  });
});
