// HTTP-level tests for /api/auth/* and the JWT cookie flow. Hits the Express
// app via Supertest — no port binding, no browser. Each test file gets its own
// isolated temp DB via createTestApp().
const request = require('supertest');
const { createTestApp, DEMO_LOGIN } = require('../helpers/test-env');

let env;
beforeAll(() => {
  env = createTestApp();
});
afterAll(() => env.cleanup());

const tokenCookie = (res) => {
  const set = res.headers['set-cookie'] || [];
  return set.find((c) => c.startsWith('go_token='));
};

describe('POST /api/auth/register', () => {
  it('creates a new user + default profile and sets the cookie', async () => {
    const res = await request(env.app)
      .post('/api/auth/register')
      .send({ username: 'alice', email: 'alice@example.com', password: 'hunter2' });
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ username: 'alice', email: 'alice@example.com' });
    expect(tokenCookie(res)).toBeTruthy();
    expect(tokenCookie(res)).toMatch(/HttpOnly/);
    expect(tokenCookie(res)).toMatch(/SameSite=Lax/i);
  });

  it('rejects missing fields with 400', async () => {
    const res = await request(env.app)
      .post('/api/auth/register')
      .send({ username: 'bob' });
    expect(res.status).toBe(400);
  });

  it('rejects short passwords', async () => {
    const res = await request(env.app)
      .post('/api/auth/register')
      .send({ username: 'bob', email: 'bob@example.com', password: '123' });
    expect(res.status).toBe(400);
  });

  it('rejects duplicate username/email with 409', async () => {
    const res = await request(env.app)
      .post('/api/auth/register')
      .send({ username: 'alice', email: 'alice2@example.com', password: 'hunter2' });
    expect(res.status).toBe(409);
  });
});

describe('POST /api/auth/login', () => {
  it('accepts the demo username + password', async () => {
    const res = await request(env.app).post('/api/auth/login').send(DEMO_LOGIN);
    expect(res.status).toBe(200);
    expect(res.body.username).toBe('demo');
    expect(tokenCookie(res)).toBeTruthy();
  });

  it('accepts the demo email as identifier', async () => {
    const res = await request(env.app)
      .post('/api/auth/login')
      .send({ identifier: 'demo@goingoutside.app', password: 'outside123' });
    expect(res.status).toBe(200);
  });

  it('rejects wrong password with 401 and same error string as unknown user', async () => {
    const badPw = await request(env.app)
      .post('/api/auth/login')
      .send({ identifier: 'demo', password: 'wrongwrong' });
    const noUser = await request(env.app)
      .post('/api/auth/login')
      .send({ identifier: 'nobody', password: 'whatever' });
    expect(badPw.status).toBe(401);
    expect(noUser.status).toBe(401);
    expect(badPw.body.error).toBe(noUser.body.error);
  });

  it('400 when fields missing', async () => {
    const res = await request(env.app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
  });
});

describe('GET /api/me', () => {
  it('401 without cookie', async () => {
    const res = await request(env.app).get('/api/me');
    expect(res.status).toBe(401);
  });

  it('returns the user when cookie is valid', async () => {
    const login = await request(env.app).post('/api/auth/login').send(DEMO_LOGIN);
    const cookie = tokenCookie(login);
    const me = await request(env.app).get('/api/me').set('Cookie', cookie);
    expect(me.status).toBe(200);
    expect(me.body.username).toBe('demo');
  });

  it('401 with a forged cookie', async () => {
    const res = await request(env.app).get('/api/me').set('Cookie', 'go_token=garbage');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/auth/logout', () => {
  it('clears the cookie', async () => {
    const res = await request(env.app).post('/api/auth/logout');
    expect(res.status).toBe(200);
    const set = res.headers['set-cookie'] || [];
    expect(set.find((c) => c.startsWith('go_token='))).toBeTruthy();
    expect(set.find((c) => c.startsWith('go_token='))).toMatch(/Expires=Thu, 01 Jan 1970|Max-Age=0/);
  });
});

describe('GET /app gating', () => {
  it('401 when not authenticated', async () => {
    const res = await request(env.app).get('/app');
    expect(res.status).toBe(401);
  });
  it('serves the app shell when authenticated', async () => {
    const login = await request(env.app).post('/api/auth/login').send(DEMO_LOGIN);
    const res = await request(env.app).get('/app').set('Cookie', tokenCookie(login));
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/html/);
    expect(res.text).toContain('id="hikes"');
  });
});
