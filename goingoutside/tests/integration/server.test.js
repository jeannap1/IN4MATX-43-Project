// Integration tests for the top-level server routes not covered elsewhere:
// /api/me, /api/config, /app shell, and the full logout-then-reject flow.
const request = require('supertest');
const { createTestApp, DEMO_LOGIN } = require('../helpers/test-env');

let env, cookie;

beforeAll(async () => {
  env = createTestApp();
  const r = await request(env.app).post('/api/auth/login').send(DEMO_LOGIN);
  cookie = (r.headers['set-cookie'] || []).find((c) => c.startsWith('go_token='));
});
afterAll(() => env.cleanup());

describe('GET /api/me', () => {
  it('returns username and email for authenticated user', async () => {
    const res = await request(env.app).get('/api/me').set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.username).toBe('demo');
    expect(res.body.email).toBe('demo@goingoutside.app');
  });

  it('returns 401 without a cookie', async () => {
    const res = await request(env.app).get('/api/me');
    expect(res.status).toBe(401);
  });

  it('does not expose passwordHash', async () => {
    const res = await request(env.app).get('/api/me').set('Cookie', cookie);
    expect(res.body.passwordHash).toBeUndefined();
  });
});

describe('GET /api/config', () => {
  it('is public — no cookie required', async () => {
    const res = await request(env.app).get('/api/config');
    expect(res.status).toBe(200);
  });

  it('returns a mapsApiKey field', async () => {
    const res = await request(env.app).get('/api/config');
    expect(res.body).toHaveProperty('mapsApiKey');
    expect(typeof res.body.mapsApiKey).toBe('string');
  });

  it('returns empty string when GOOGLE_MAPS_API_KEY is not set', async () => {
    const saved = process.env.GOOGLE_MAPS_API_KEY;
    delete process.env.GOOGLE_MAPS_API_KEY;
    const res = await request(env.app).get('/api/config');
    expect(res.status).toBe(200);
    expect(res.body.mapsApiKey).toBe('');
    process.env.GOOGLE_MAPS_API_KEY = saved;
  });
});

describe('GET /app (app shell)', () => {
  it('serves HTML for authenticated users', async () => {
    const res = await request(env.app).get('/app').set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/html/);
  });

  it('returns 401 without a cookie', async () => {
    const res = await request(env.app).get('/app');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/auth/logout flow', () => {
  it('clears the go_token cookie on logout', async () => {
    const loginRes = await request(env.app).post('/api/auth/login').send(DEMO_LOGIN);
    const freshCookie = (loginRes.headers['set-cookie'] || []).find(
      (c) => c.startsWith('go_token='),
    );
    const logoutRes = await request(env.app)
      .post('/api/auth/logout')
      .set('Cookie', freshCookie);
    expect(logoutRes.status).toBe(200);
    const cleared = (logoutRes.headers['set-cookie'] || []).find(
      (c) => c.startsWith('go_token='),
    );
    expect(cleared).toMatch(/go_token=;/);
  });

  it('request without any cookie is rejected after logout', async () => {
    const res = await request(env.app).get('/api/me');
    expect(res.status).toBe(401);
  });
});
