# Job Portal

A job marketplace: seeker profiles, employer job postings, search, applications, and admin moderation.

Two fully independent projects, each with their own `package.json`/`node_modules` — no shared root tooling:

- `client/` — Vite + React + TypeScript frontend (SPA, client-side routing via React Router), CSS Modules
- `server/` — Express + TypeScript API, MySQL via raw `mysql2` (no ORM), custom auth (bcrypt + JWT cookies)

They run as separate processes on separate ports and talk over HTTP with CORS + credentialed cookies — there is no shared backend code in `client/`.

## Getting started

**server/**
1. Copy `.env.example` to `.env`, fill in `DATABASE_URL` (MySQL) and `AUTH_SECRET`.
2. `cd server && npm install`
3. Apply the database schema: `npm run db:migrate`
4. Seed reference data (categories, districts), a default admin account, and 3 demo companies with 6 published jobs: `npm run db:seed` — prints credentials on first run. Admin: `ADMIN_EMAIL`/`ADMIN_PASSWORD` env vars, or `admin@jobportal.local` / `changeme123` by default (change the password after first login). Demo employers: `hr@bengalsoftware.demo`, `careers@padmafinance.demo`, `jobs@greendeltamarketing.demo`, all sharing `DEMO_EMPLOYER_PASSWORD` (default `demopass123`).

**client/**
1. Copy `.env.local.example` to `.env.local` — sets `VITE_API_URL` (defaults to `http://localhost:4000`). The client never sees `AUTH_SECRET`; it holds no server logic and reads the current user via `GET /api/auth/me` (session cookie sent automatically with `credentials: 'include'`).
2. `cd client && npm install`

### Running

`client/` and `server/` are fully independent — there's no shared root tooling by default, so plain `npm run dev` at the repo root has nothing to run unless you install the convenience script below.

Run each in its own terminal:
```
cd server && npm run dev   # http://localhost:4000
cd client && npm run dev   # http://localhost:3000
```

Or install the root-level convenience script once (`concurrently` shells out to the two commands above — `client/` and `server/` remain fully independent, no shared `node_modules`):
```
npm install   # from the repo root, once
npm run dev   # starts both together
```

Open [http://localhost:3000](http://localhost:3000) — the homepage calls the API's `/api/health` from the browser to confirm the client↔server↔database chain is wired up.

## Project layout

- `client/src/pages/` — route-level components: `auth/` login/register/forgot-reset-password, `seeker/` (profile, applications, saved jobs, settings), `employer/` (company, job posting wizard, applicants), `admin/` (dashboard, job/company moderation, fraud reports, users, master data, audit log), `jobs/` + `companies/` public browsing. `client/src/App.tsx` wires them into a `react-router-dom` route tree; `client/src/lib/ProtectedRoute.tsx` / `GuestOnlyRoute.tsx` enforce role-gated routes client-side (no server-side middleware — this is a pure SPA).
- `client/src/lib/api.ts` — fetch wrapper for calling the API (`VITE_API_URL`, sends cookies via `credentials: 'include'`). `client/src/lib/AuthContext.tsx` fetches `GET /api/auth/me` on load and exposes `{ user, loading, refresh }` to the whole tree.
- `server/src/index.ts` — Express app entrypoint (CORS, JSON body parsing, route mounting). `server/src/routes/` — one router per resource. `server/src/repositories/` — all SQL lives here, nothing raw in routes. `server/src/lib/` — auth (bcrypt/JWT/cookies), AES-256-GCM field encryption for NID/passport, local-disk file storage, PDF CV generation, the scam-keyword scanner.
- `server/db/migrations/*.sql` — hand-written schema migrations, applied in filename order and tracked in a `schema_migrations` table. `server/db/migrate.ts` is the runner; `server/db/seed.ts` seeds reference data and the default admin account.

## Scope

This build covers the marketplace's irreducible core end to end: seeker profile + CV, employer company profile + job posting, public search, apply, and admin moderation (all six milestones done). Payments, messaging, the CV database, real-time notifications, and SMS OTP are deferred — see the plan history for the full [1]/[2]/[3] triage against the original feature catalog.
