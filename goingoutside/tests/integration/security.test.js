// Focused security tests. The store writes user-controlled bytes to disk, so
// we want explicit coverage of body-size limits, path-traversal handling on
// uploads, and "no script execution" on rendered profile fields.
const request = require('supertest');
const { createTestApp, DEMO_LOGIN, TINY_PNG_DATA_URL } = require('../helpers/test-env');

let env;
let cookie;

beforeAll(async () => {
  env = createTestApp();
  const r = await request(env.app).post('/api/auth/login').send(DEMO_LOGIN);
  cookie = (r.headers['set-cookie'] || []).find((c) => c.startsWith('go_token='));
});
afterAll(() => env.cleanup());

describe('body-size limit (Express json limit = 6mb)', () => {
  it('rejects oversized JSON bodies before they hit the store', async () => {
    const giantDataUrl = 'data:image/png;base64,' + 'A'.repeat(8 * 1024 * 1024);
    const res = await request(env.app)
      .post('/api/profile/photo')
      .set('Cookie', cookie)
      .send({ dataUrl: giantDataUrl });
    expect([400, 413]).toContain(res.status);
  });
});

describe('CSP-adjacent: bio/name stored verbatim (escaping is the renderer’s job)', () => {
  it('round-trips a script-like string without executing or transforming it', async () => {
    const xss = '<img src=x onerror="alert(1)">';
    await request(env.app)
      .put('/api/profile')
      .set('Cookie', cookie)
      .send({ bio: xss });
    const me = await request(env.app).get('/api/profile').set('Cookie', cookie);
    expect(me.body.bio).toBe(xss);
    // The Playwright E2E spec asserts the renderer treats this as text, not HTML.
  });
});

describe('photo path sanitization (defense in depth)', () => {
  it('photo uploads always land under /uploads/, never escape it', async () => {
    const res = await request(env.app)
      .post('/api/profile/photo')
      .set('Cookie', cookie)
      .send({ dataUrl: TINY_PNG_DATA_URL });
    expect(res.body.photo.startsWith('/uploads/')).toBe(true);
    expect(res.body.photo).not.toContain('..');
  });
});

describe('JWT cookie attributes', () => {
  it('login sets HttpOnly + SameSite=Lax', async () => {
    const r = await request(env.app).post('/api/auth/login').send(DEMO_LOGIN);
    const c = (r.headers['set-cookie'] || []).find((x) => x.startsWith('go_token='));
    expect(c).toMatch(/HttpOnly/);
    expect(c).toMatch(/SameSite=Lax/i);
  });
});
