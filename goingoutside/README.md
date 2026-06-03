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
├── server.js             # Entry point
├── routes/
│   └── auth.js           # POST /api/auth/register, /login, /logout
├── middleware/
│   └── auth.js           # requireAuth middleware (JWT cookie check)
├── public/
│   ├── index.html        # Landing + auth forms (public)
│   └── app.html          # Main app (protected, served only when logged in)
├── .env.example
└── package.json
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
