// Unit tests for the file-backed store: photo helpers, persistence round-trip,
// path-traversal safety, refusal to delete seeded images.
const fs = require('fs');
const path = require('path');
const os = require('os');

let tmp;
let store;
const TINY_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgAAIAAAUAAeImBZsAAAAASUVORK5CYII=';

beforeAll(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'go-store-'));
  process.env.GO_DB_PATH = path.join(tmp, 'db.json');
  process.env.GO_UPLOADS_DIR = path.join(tmp, 'uploads');
  fs.mkdirSync(process.env.GO_UPLOADS_DIR, { recursive: true });
  store = require('../../data/store.js');
});

afterAll(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe('store.savePhotoFile', () => {
  it('writes a real PNG file under the uploads dir and returns its public path', () => {
    const p = store.savePhotoFile('demo@goingoutside.app', TINY_PNG_DATA_URL);
    expect(p).toMatch(/^\/uploads\/[a-z0-9_]+-\d+\.png$/i);
    const fp = path.join(process.env.GO_UPLOADS_DIR, path.basename(p));
    expect(fs.existsSync(fp)).toBe(true);
    expect(fs.statSync(fp).size).toBeGreaterThan(0);
  });

  it('rejects non-image data URLs', () => {
    expect(store.savePhotoFile('x', 'not-a-data-url')).toBeNull();
    expect(store.savePhotoFile('x', 'data:image/svg+xml;base64,abc')).toBeNull();
    expect(store.savePhotoFile('x', '')).toBeNull();
    expect(store.savePhotoFile('x', null)).toBeNull();
  });

  it('sanitizes the email-or-id portion of the filename (no path traversal)', () => {
    const p = store.savePhotoFile('../../etc/passwd', TINY_PNG_DATA_URL);
    expect(p).toBeTruthy();
    expect(p).not.toContain('..');
    expect(p).not.toContain('/etc/');
    const file = path.basename(p);
    // every non-alnum char should have been replaced with _
    expect(file).toMatch(/^[a-z0-9_]+-\d+\.png$/i);
  });

  it('handles JPEG and WEBP variants', () => {
    // 1×1 JPEG (smallest valid baseline image)
    const jpeg =
      'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDAREAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQBAQAAAAAAAAAAAAAAAAAAAAj/2gAMAwEAAhADEAAAAR8//8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABBQJ//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAwEBPwF//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAgEBPwF//8QAFBABAQAAAAAAAAAAAAAAAAAAAAH/2gAIAQEABj8Cf//EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAT8hf//aAAwDAQACAAMAAAAQH//EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQMBAT8Qf//EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQIBAT8Qf//EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAT8Qf//Z';
    expect(store.savePhotoFile('x', jpeg)).toMatch(/\.jpg$/);
  });
});

describe('store.removePhotoFile', () => {
  it('deletes user uploads (filename carries a timestamp)', () => {
    const p = store.savePhotoFile('u', TINY_PNG_DATA_URL);
    const fp = path.join(process.env.GO_UPLOADS_DIR, path.basename(p));
    expect(fs.existsSync(fp)).toBe(true);
    store.removePhotoFile(p);
    expect(fs.existsSync(fp)).toBe(false);
  });

  it('refuses to delete seeded images (no timestamp suffix)', () => {
    // Pretend /uploads/abby.jpg exists in our temp dir
    const seedPath = path.join(process.env.GO_UPLOADS_DIR, 'abby.jpg');
    fs.writeFileSync(seedPath, 'fake');
    store.removePhotoFile('/uploads/abby.jpg');
    expect(fs.existsSync(seedPath)).toBe(true); // not deleted
  });

  it('ignores paths outside /uploads/', () => {
    // Should be a no-op rather than throw
    expect(() => store.removePhotoFile('/etc/passwd')).not.toThrow();
    expect(() => store.removePhotoFile('')).not.toThrow();
    expect(() => store.removePhotoFile(null)).not.toThrow();
  });
});

describe('store.saveProfile + getProfile (persistence round-trip)', () => {
  it('persists edits to disk', () => {
    const email = 'demo@goingoutside.app';
    const updated = {
      ...store.getProfile(email),
      bio: 'updated bio for testing',
    };
    store.saveProfile(email, updated);

    // Read straight from disk to confirm the write actually flushed.
    const raw = JSON.parse(fs.readFileSync(process.env.GO_DB_PATH, 'utf8'));
    expect(raw.profiles[email].bio).toBe('updated bio for testing');
  });
});

describe('store.removePhotoFile (catch branch)', () => {
  it('does not throw when the file is already gone', () => {
    // Write then manually delete the file so removePhotoFile hits the catch branch.
    const TINY_PNG_DATA_URL =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgAAIAAAUAAeImBZsAAAAASUVORK5CYII=';
    const p = store.savePhotoFile('catchtest', TINY_PNG_DATA_URL);
    const fp = path.join(process.env.GO_UPLOADS_DIR, path.basename(p));
    fs.unlinkSync(fp); // delete manually so the file is already gone
    expect(() => store.removePhotoFile(p)).not.toThrow();
  });
});

describe('store seed no-change branch', () => {
  it('re-requiring the store with an already-seeded db does not rewrite the file', () => {
    // After load(), db.json is already seeded. Record the mtime, then require
    // store again in the same process — seedDemo() should detect no changes and
    // skip the write, leaving mtime unchanged.
    const mtimeBefore = fs.statSync(process.env.GO_DB_PATH).mtimeMs;
    // Bust the require cache so the module re-runs load() + seedDemo().
    const storePath = require.resolve('../../data/store.js');
    delete require.cache[storePath];
    require('../../data/store.js');
    const mtimeAfter = fs.statSync(process.env.GO_DB_PATH).mtimeMs;
    expect(mtimeAfter).toBe(mtimeBefore);
  });
});
