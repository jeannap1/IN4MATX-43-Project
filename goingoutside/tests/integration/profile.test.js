const fs = require('fs');
const path = require('path');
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

describe('GET /api/profile', () => {
  it('returns the demo default profile', async () => {
    const res = await request(env.app).get('/api/profile').set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe('demo@goingoutside.app');
    expect(res.body.interests.difficulty).toBe(3);
    expect(res.body.interests.distance).toBe(8);
    expect(Array.isArray(res.body.interests.environments)).toBe(true);
  });

  it('401 without cookie', async () => {
    const res = await request(env.app).get('/api/profile');
    expect(res.status).toBe(401);
  });
});

describe('PUT /api/profile', () => {
  it('clamps out-of-range interest values', async () => {
    const res = await request(env.app)
      .put('/api/profile')
      .set('Cookie', cookie)
      .send({
        interests: { difficulty: 99, distance: -5, pace: 100, environments: [], views: [] },
      });
    expect(res.status).toBe(200);
    expect(res.body.interests.difficulty).toBe(5);
    expect(res.body.interests.distance).toBe(1);
    expect(res.body.interests.pace).toBe(6);
  });

  it('dedupes and caps environment tags', async () => {
    const dupes = ['Forest', 'forest', 'FOREST', '  Forest  '];
    const giant = Array.from({ length: 30 }, (_, i) => 'tag' + i);
    const res = await request(env.app)
      .put('/api/profile')
      .set('Cookie', cookie)
      .send({ interests: { environments: [...dupes, ...giant], views: [] } });
    expect(res.body.interests.environments[0]).toBe('Forest');
    // dedupe brought Forest to 1; cap brings total to 20
    expect(res.body.interests.environments.length).toBe(20);
  });

  it('preserves email even if client tries to change it', async () => {
    const res = await request(env.app)
      .put('/api/profile')
      .set('Cookie', cookie)
      .send({ email: 'hacker@example.com', name: 'Test User' });
    expect(res.body.email).toBe('demo@goingoutside.app');
    expect(res.body.name).toBe('Test User');
  });
});

describe('POST /api/profile/photo', () => {
  it('writes a real image file and updates the profile path', async () => {
    const res = await request(env.app)
      .post('/api/profile/photo')
      .set('Cookie', cookie)
      .send({ dataUrl: TINY_PNG_DATA_URL });
    expect(res.status).toBe(200);
    expect(res.body.photo).toMatch(/^\/uploads\/.+\.png$/);

    const fp = path.join(env.uploadsDir, path.basename(res.body.photo));
    expect(fs.existsSync(fp)).toBe(true);

    // GET profile now reflects the new photo
    const me = await request(env.app).get('/api/profile').set('Cookie', cookie);
    expect(me.body.photo).toBe(res.body.photo);
  });

  it('rejects unsupported formats with 400', async () => {
    const res = await request(env.app)
      .post('/api/profile/photo')
      .set('Cookie', cookie)
      .send({ dataUrl: 'data:image/svg+xml;base64,abc' });
    expect(res.status).toBe(400);
  });

  it('replacing the photo deletes the previous upload', async () => {
    const first = await request(env.app)
      .post('/api/profile/photo')
      .set('Cookie', cookie)
      .send({ dataUrl: TINY_PNG_DATA_URL });
    const firstPath = path.join(env.uploadsDir, path.basename(first.body.photo));
    expect(fs.existsSync(firstPath)).toBe(true);

    const second = await request(env.app)
      .post('/api/profile/photo')
      .set('Cookie', cookie)
      .send({ dataUrl: TINY_PNG_DATA_URL });
    expect(second.status).toBe(200);
    // first file should be gone
    expect(fs.existsSync(firstPath)).toBe(false);
  });
});

describe('DELETE /api/profile/photo', () => {
  it('clears the photo path and removes the file', async () => {
    const up = await request(env.app)
      .post('/api/profile/photo')
      .set('Cookie', cookie)
      .send({ dataUrl: TINY_PNG_DATA_URL });
    const fp = path.join(env.uploadsDir, path.basename(up.body.photo));
    expect(fs.existsSync(fp)).toBe(true);

    const del = await request(env.app).delete('/api/profile/photo').set('Cookie', cookie);
    expect(del.status).toBe(200);
    expect(del.body.photo).toBe('');
    expect(fs.existsSync(fp)).toBe(false);
  });

  it('succeeds and returns empty string when photo is already empty', async () => {
    // Make sure photo is cleared first
    await request(env.app).delete('/api/profile/photo').set('Cookie', cookie);
    // Delete again when photo is already '' — hits the removePhotoFile('') branch
    const res = await request(env.app).delete('/api/profile/photo').set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.photo).toBe('');
  });
});

describe('POST /api/profile/photo edge cases', () => {
  it('returns 400 when no body is sent', async () => {
    const res = await request(env.app)
      .post('/api/profile/photo')
      .set('Cookie', cookie);
    expect(res.status).toBe(400);
  });
});

describe('PUT /api/profile edge cases', () => {
  it('ignores a non-string photo value and keeps the current photo', async () => {
    const before = await request(env.app).get('/api/profile').set('Cookie', cookie);
    const currentPhoto = before.body.photo;

    const res = await request(env.app)
      .put('/api/profile')
      .set('Cookie', cookie)
      .send({ photo: 42 }); // number, not a string
    expect(res.status).toBe(200);
    expect(res.body.photo).toBe(currentPhoto);
  });

  it('accepts a string photo value and stores it', async () => {
    const res = await request(env.app)
      .put('/api/profile')
      .set('Cookie', cookie)
      .send({ photo: '/uploads/custom.png' });
    expect(res.status).toBe(200);
    expect(res.body.photo).toBe('/uploads/custom.png');
  });

  it('handles a PUT with no body without crashing', async () => {
    const res = await request(env.app)
      .put('/api/profile')
      .set('Cookie', cookie);
    expect(res.status).toBe(200);
  });
});
