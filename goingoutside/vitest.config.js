// Vitest config. We use a Node environment (no jsdom needed — scoring.js is
// UMD and runs fine under CommonJS require). Each test file runs in its own
// fork so module caching / process.env mutations don't leak between suites.
const { defineConfig } = require('vitest/config');

module.exports = defineConfig({
  test: {
    environment: 'node',
    globals: true, // expose describe/it/expect as globals so test files can stay CJS
    include: ['tests/unit/**/*.test.js', 'tests/integration/**/*.test.js'],
    exclude: ['tests/e2e/**', 'node_modules/**'],
    // Isolate per file so process.env (GO_DB_PATH) doesn't bleed between
    // integration tests that each create their own temp dir.
    pool: 'forks',
    poolOptions: { forks: { singleFork: false } },
    fileParallelism: false,
    testTimeout: 10_000,
    reporters: ['default'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: [
        'app.js',
        'server.js',
        'data/**/*.js',
        'routes/**/*.js',
        'middleware/**/*.js',
        'public/lib/**/*.js',
      ],
      exclude: ['public/uploads/**', 'data/db.json', 'server.js'],
    },
  },
});
