// Playwright config. Spawns the real Node server against a temp DB (via
// GO_DB_PATH) so E2E tests don't write into data/db.json. Google Maps is
// stubbed per-spec (see tests/e2e/_helpers.js) so CI doesn't need a real key.
const { defineConfig, devices } = require('@playwright/test');
const path = require('path');
const os = require('os');
const fs = require('fs');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'go-e2e-'));
const uploads = path.join(tmp, 'uploads');
fs.mkdirSync(uploads, { recursive: true });

module.exports = defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  retries: 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL: 'http://localhost:4321',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: 'node server.js',
    url: 'http://localhost:4321/',
    reuseExistingServer: false,
    timeout: 20_000,
    env: {
      PORT: '4321',
      GO_DB_PATH: path.join(tmp, 'db.json'),
      GO_UPLOADS_DIR: uploads,
      JWT_SECRET: 'e2e-test-secret',
      // Empty key forces the client to show the map error overlay rather than
      // contacting Google. The Maps script itself is intercepted in specs.
      GOOGLE_MAPS_API_KEY: '',
    },
  },
});
