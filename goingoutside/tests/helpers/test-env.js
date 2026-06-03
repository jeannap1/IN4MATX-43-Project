// Spin up the Express app with an isolated DB + uploads dir so integration
// tests don't pollute the real data/db.json. Each call returns a fresh app
// bound to a brand-new temp directory.
//
// Usage:
//   const { app, cleanup } = createTestApp();
//   // ... supertest(app) ...
//   afterAll(cleanup);

const fs = require('fs');
const os = require('os');
const path = require('path');

function createTestApp() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'go-test-'));
  const dbPath = path.join(dir, 'db.json');
  const uploadsDir = path.join(dir, 'uploads');
  fs.mkdirSync(uploadsDir, { recursive: true });

  process.env.GO_DB_PATH = dbPath;
  process.env.GO_UPLOADS_DIR = uploadsDir;
  process.env.JWT_SECRET = 'test-secret-do-not-use-in-prod';

  // Drop any cached copy of the store/app modules so they re-read the env vars.
  const root = path.resolve(__dirname, '..', '..');
  for (const k of Object.keys(require.cache)) {
    if (k.startsWith(root) && !k.includes('node_modules')) {
      delete require.cache[k];
    }
  }

  // eslint-disable-next-line global-require
  const app = require('../../app');

  return {
    app,
    dir,
    dbPath,
    uploadsDir,
    cleanup() {
      try {
        fs.rmSync(dir, { recursive: true, force: true });
      } catch {
        /* best-effort */
      }
    },
  };
}

// Smallest valid PNG (1×1 red pixel) as a data URL, for photo upload tests.
const TINY_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgAAIAAAUAAeImBZsAAAAASUVORK5CYII=';

const DEMO_LOGIN = { identifier: 'demo', password: 'outside123' };

module.exports = { createTestApp, TINY_PNG_DATA_URL, DEMO_LOGIN };
