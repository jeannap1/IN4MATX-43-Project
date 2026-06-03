// Pragmatic ESLint setup. Errors only catch real bugs (undeclared vars, unused
// catch bindings, etc.); style is delegated to Prettier so the two never argue.
module.exports = {
  root: true,
  env: {
    browser: true,
    node: true,
    es2022: true,
  },
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'script',
  },
  extends: ['eslint:recommended', 'prettier'],
  ignorePatterns: [
    'node_modules/',
    'data/db.json',
    'public/uploads/',
    'public/**/*.html',
    'coverage/',
    'playwright-report/',
    'test-results/',
  ],
  rules: {
    'no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    'no-empty': ['error', { allowEmptyCatch: true }],
    'no-console': 'off',
    'no-prototype-builtins': 'off',
  },
  overrides: [
    {
      // The browser app code.
      files: ['public/**/*.js'],
      env: { browser: true, node: false },
      globals: {
        google: 'readonly',
        Scoring: 'readonly',
        module: 'readonly', // UMD wrapper checks `typeof module`
      },
    },
    {
      // k6 load scripts use ESM imports against the k6 runtime.
      files: ['tests/load/**/*.js'],
      parserOptions: { sourceType: 'module' },
      globals: { __ENV: 'readonly' },
    },
    {
      files: ['tests/**/*.js', '**/*.test.js', '**/*.spec.js'],
      env: { node: true },
      globals: {
        describe: 'readonly', it: 'readonly', test: 'readonly',
        expect: 'readonly',
        beforeAll: 'readonly', afterAll: 'readonly',
        beforeEach: 'readonly', afterEach: 'readonly',
        vi: 'readonly',
      },
    },
  ],
};
