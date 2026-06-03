# GoingOutside — Backend

A Node.js/Express server with JWT-based authentication for the GoingOutside app.

## Stack

- **Express** — web server
- **bcryptjs** — password hashing
- **jsonwebtoken** — session tokens stored in httpOnly cookies
- **dotenv** — environment config

## Quick start

```bash
# 1. Go to website subfolder
cd goingoutside

# 2. Install node dependencies to run the website
npm install

# 3. Create your .env file using our key template
cp .env.example .env
# Edit .env - set a real JWT_SECRET for account security and add a google api key to make the map work.

# 4. Start the server
npm start
# or for auto-reload during development:
npm run dev

# 5. Open http://localhost:3000
```

## Project structure

```
goingoutside/
├── app.js                # Express app definition (mounted routes, middleware)
├── server.js             # Entry point — just `require('./app').listen(PORT)`
├── routes/
│   ├── auth.js           # POST /api/auth/register, /login, /logout
│   ├── profile.js        # GET/PUT /api/profile, photo upload
│   ├── friends.js        # GET /api/friends (seeded profiles)
│   ├── trails.js         # GET /api/trails (real-world hike catalog)
│   └── _validators.js    # num/str/tags input sanitizers
├── middleware/
│   └── auth.js           # requireAuth middleware (JWT cookie check)
├── data/
│   ├── store.js          # JSON-file-backed user/profile/friend/trail store
│   └── db.json           # Auto-managed; do not edit by hand
├── public/
│   ├── index.html        # Landing + auth forms (public)
│   ├── app.html          # Main app (protected, served only when logged in)
│   ├── lib/scoring.js    # Pure helpers shared with the unit test suite
│   └── uploads/          # User-uploaded profile photos
├── tests/                # See "Testing" below
├── .env.example
├── .eslintrc.cjs
├── .prettierrc.json
├── vitest.config.js
├── playwright.config.js
└── package.json
```

## Testing

The test suite has four layers — each can run independently. See
`tests/` for the actual specs.

```bash
npm install              # installs dev tooling (vitest, supertest, playwright, eslint, prettier)
npm run lint             # ESLint (catches undeclared vars, dead code, etc.)
npm run format:check     # Prettier formatting check
npm run test:unit        # Vitest — pure helpers, validators, store
npm run test:integration # Supertest — every API route against a temp DB
npm test                 # unit + integration
npm run test:coverage    # same, with V8 coverage report in ./coverage/

# E2E (browser) — installs Chromium on first run
npm run test:e2e:install
npm run test:e2e         # Playwright + axe-core a11y, real server + temp DB

# Load test (requires the k6 binary: brew install k6)
npm start                # in another terminal
npm run test:load        # 30-VU ramp against /api/trails + /api/friends

# Security
npm audit                # known-CVE check on dependencies
# OWASP ZAP baseline (separate; uses Docker):
docker run -t owasp/zap2docker-stable zap-baseline.py \
  -t http://host.docker.internal:3000
```

### Test isolation

`data/store.js` reads `GO_DB_PATH` and `GO_UPLOADS_DIR` from the environment.
The integration helper (`tests/helpers/test-env.js`) and the Playwright config
both point these at a throwaway temp directory, so tests never write to the
real `data/db.json` or `public/uploads/`.

### What each layer covers

| Layer | Where | What it verifies |
|---|---|---|
| Static | `npm run lint`, `npm audit` | Syntax, dead code, known CVEs |
| Unit | `tests/unit/` | Pure helpers: Haversine, Jaccard, match score, validators, seed integrity, photo path safety |
| Integration | `tests/integration/` | Every API route + auth middleware against a temp DB |
| E2E | `tests/e2e/` | Real browser flows (login → search hikes → start hike); a11y via axe-core |
| Load | `tests/load/` | k6 ramp to 30 VUs; p95 < 250ms |

### CI suggestion

```yaml
# .github/workflows/ci.yml (sketch)
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npm run test:e2e:install
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v4
        if: always()
        with: { name: playwright-report, path: playwright-report/ }
```

## API endpoints

| Method | Path | Auth? | Description |
|--------|------|-------|-------------|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Sign in, sets cookie |
| POST | `/api/auth/logout` | No | Clears cookie |
| GET | `/api/me` | Yes | Returns `{ username, email }` |
| GET | `/app` | Yes | Serves the protected app shell |

## Swapping in a real database

The user store in `routes/auth.js` is an in-memory array — it resets every server restart. To persist users, replace the `users` array and its `.find()` / `.push()` calls with your DB driver of choice:

- **SQLite** (easiest): `npm install better-sqlite3`
- **PostgreSQL**: `npm install pg`
- **MongoDB**: `npm install mongoose`

## Security notes

- Passwords are hashed with bcrypt (cost factor 12)
- JWTs live in `httpOnly` cookies — not accessible from JavaScript
- Set `NODE_ENV=production` in your `.env` to enable the `Secure` cookie flag (requires HTTPS)
- Change `JWT_SECRET` to a long random string before deploying
