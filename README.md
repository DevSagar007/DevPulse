# DevPulse API

An internal issue and feature tracker for software teams. Team members report bugs, suggest features and follow each item from `open` to `resolved`.

- **Live API:** _add your Vercel URL here after deploying_
- **Repository:** https://github.com/DevSagar007/DevPulse

## Features

- Sign up and log in with JWT authentication. Passwords are hashed with bcrypt and never returned.
- Two roles:
  - **contributor:** creates issues, views all issues, and edits their own issue while it is `open`.
  - **maintainer:** edits or deletes any issue and changes its status.
- Issues are bug reports or feature requests. Their status is `open`, `in_progress` or `resolved`.
- List issues sorted by `newest` or `oldest`, and filter them by `type` and `status`.
- Each issue includes its reporter's details, fetched without SQL JOINs.
- Every response has the same shape, and one central error handler returns clear status codes (400, 401, 403, 404, 409).
- A Postman collection covers every endpoint and permission rule with 95 automated checks.

## Tech Stack

| Area | Tool |
|---|---|
| Runtime | Node.js 24+ |
| Language | TypeScript (strict, no `any`) |
| Framework | Express 5 (modular routers) |
| Database | PostgreSQL on NeonDB, native `pg` driver, raw SQL with `pool.query()` |
| Auth | jsonwebtoken, bcrypt (10 salt rounds) |
| Status codes | http-status-codes |
| Build | tsup (esbuild), tsx for development |
| Hosting | Vercel |

## Getting Started

**Prerequisites:** Node.js 24 or newer and a PostgreSQL database (for example a free [Neon](https://neon.tech) project).

```bash
# 1. Clone and install
git clone https://github.com/DevSagar007/DevPulse.git
cd DevPulse
npm install

# 2. Add environment variables
cp .env.example .env   # then fill in the values

# 3. Create the tables
npm run db:init

# 4. Start the dev server (http://localhost:5000)
npm run dev
```

### Environment variables

| Name | Example | Purpose |
|---|---|---|
| `PORT` | `5000` | Port for the local server |
| `CONNECTIONSTRING` | `postgresql://user:pass@host/db?sslmode=require` | PostgreSQL connection string |
| `JWT_SECRET` | a long random string | Signs and verifies tokens |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start with auto-reload (tsx) |
| `npm run build` | Type-check with `tsc`, then bundle to `dist/` with tsup |
| `npm start` | Run the built server (`dist/server.js`) |
| `npm run db:init` | Create the tables and triggers (safe to run again) |
| `npm run typecheck` | Type-check only |

## API Endpoints

Base URL: `http://localhost:5000` locally, or the live URL above.

Protected routes need the header `Authorization: <token>`, using the token from login.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | Public | Register a contributor or maintainer |
| POST | `/api/auth/login` | Public | Log in and receive a JWT |
| POST | `/api/issues` | Logged in | Create a bug or feature request |
| GET | `/api/issues` | Public | List issues (`?sort=newest\|oldest&type=bug\|feature_request&status=open\|in_progress\|resolved`) |
| GET | `/api/issues/:id` | Public | Get one issue with its reporter |
| PATCH | `/api/issues/:id` | Maintainer (any issue), contributor (own issue, while `open`) | Update title, description, type. Only a maintainer can change `status` |
| DELETE | `/api/issues/:id` | Maintainer | Delete an issue |

### Example: create an issue

```http
POST /api/issues
Authorization: <JWT_TOKEN>
Content-Type: application/json

{
  "title": "Database connection timeout under load",
  "description": "Pool exhausts after 50+ concurrent queries, causing 500 errors",
  "type": "bug"
}
```

### Response format

```jsonc
// Success
{ "success": true, "message": "Issue created successfully", "data": { ... } }

// Error
{ "success": false, "message": "Validation failed", "errors": { "title": "Title is required" } }
```

| Code | When |
|---|---|
| 200 / 201 | Success / created |
| 400 | Invalid input or duplicate email |
| 401 | Missing, invalid or expired token |
| 403 | Logged in, but not allowed (wrong role or not the owner) |
| 404 | Issue or route not found |
| 409 | Contributor edits an issue that is no longer `open` |
| 500 | Unexpected server error |

### Postman

Import `postman/DevPulse.postman_collection.json` and set `baseUrl`. Run the **Auth** folder first: it saves the contributor and maintainer tokens that the **Issues** folder uses.

## Database Schema

**users**

| Column | Type | Rules |
|---|---|---|
| id | BIGINT identity | Primary key, auto-increment |
| name | VARCHAR(150) | Required |
| email | VARCHAR(255) | Required, unique |
| password | TEXT | Required, bcrypt hash, never returned |
| role | VARCHAR(20) | `contributor` (default) or `maintainer` |
| created_at | TIMESTAMPTZ | Set on insert |
| updated_at | TIMESTAMPTZ | Refreshed on update by a trigger |

**issues**

| Column | Type | Rules |
|---|---|---|
| id | BIGINT identity | Primary key, auto-increment |
| title | VARCHAR(150) | Required, max 150 characters |
| description | TEXT | Required, min 20 characters |
| type | VARCHAR(20) | `bug` or `feature_request` |
| status | VARCHAR(20) | `open` (default), `in_progress` or `resolved` |
| reporter_id | BIGINT | The user who reported it (checked in code, no foreign key) |
| created_at | TIMESTAMPTZ | Set on insert |
| updated_at | TIMESTAMPTZ | Refreshed on update by a trigger |

The full SQL is in [`src/db/schema.ts`](src/db/schema.ts).

## Project Structure

```
src/
├── app.ts              Express app, routes, error handlers
├── server.ts           Starts the server
├── config/             Environment variables
├── db/                 Pool, schema, db:init script
├── middleware/         requireAuth, requireRole, error handler
├── modules/
│   ├── auth/           signup, login
│   └── issues/         issue CRUD and permissions
├── types/              Express Request.user type
└── utils/              AppError, sendResponse, JWT, validation, SQL helpers
```

Each module has its own router, controller, service, validation and interface file.

## Deployment (Vercel)

1. Import the GitHub repository in Vercel.
2. Add `CONNECTIONSTRING`, `JWT_SECRET` and `JWT_EXPIRES_IN` under **Environment Variables**.
3. Deploy. `vercel.json` tells Vercel to run `npm run build` and serve `dist/app.js`.
4. Run `npm run db:init` once against the production database if its tables do not exist yet.
