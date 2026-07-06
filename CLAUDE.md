# Project Memory — "Snip" URL Shortener

Instructions and context for Claude Code sessions working in this repo.

## What this is
A portfolio project by Jagiryala Deepak Goud (full-stack SWE) to strengthen a public GitHub and demonstrate end-to-end, self-deployed full-stack work. **A URL shortener with analytics.** Full spec in `PROJECT_BRIEF.md`; background/history in `SESSION_HISTORY.md`.

## Stack (free tiers only — no AWS account)
- **Backend:** Node + Elysia + TypeScript, Mongoose. Deploy on **Render**.
- **Database:** MongoDB Atlas (M0 free).
- **Cache:** Upstash Redis (free).
- **Frontend:** React + Vite + Tailwind + Recharts. Deploy on **Vercel**.
- **Auth:** JWT (self-implemented).

## Conventions
- TypeScript, no `any`. Match idiomatic Elysia + React patterns.
- Keep comments short; explain non-obvious logic only.
- Secrets in `.env` (gitignored) — never hardcode or commit credentials.
- Every feature must be interview-defensible (the author will be asked about it).

## Working with the author
- **The author handles ALL git manually** — do NOT run any git command (init/add/commit/push/etc.). Just say when a slice is ready.
- Free infra only; flag anything that would incur cost before adding it.

## Status
- [x] Backend scaffolded (Bun + Elysia + TS)
- [x] Backend core (shortcode, cached redirect) — verified: create + 302 redirect + Redis cache-hit working; 400/404 handled
- [x] Local dev infra (docker-compose: Mongo + Redis)
- [x] Auth (JWT) — self-implemented HS256 JWT + Bun.password (argon2); register/login, scoped `requireAuth` guard, link ownership. Verified: 201/409/422/401/200 flows + owner-scoped listing.
- [x] Frontend scaffold + auth pages — Vite + React 19 + TS + Tailwind v4 (Throughput tokens) + TanStack Router/Query + dark mode + HopLine signature. Landing, Login, Register, Dashboard. Verified E2E in browser: register → dashboard → create link works; light + dark.
- [x] Analytics API + dashboard page — Click model + UA/referrer parsing; redirect records clicks + Redis hit/miss counters; owner-scoped `/api/links/:code/analytics` (aggregation: over-time, referrers, devices, cache ratio). Frontend `/links/$code` page with Recharts (area/bar/donut) + cache panel. Verified in browser with real data.
- [~] Deploy — cloud DBs verified (Atlas + Upstash connect & cache works end-to-end); deploy configs ready (`render.yaml`, `backend/Dockerfile`, `frontend/vercel.json`, prod CORS via `FRONTEND_URL`, `DEPLOY.md`). Remaining: push to GitHub → Render → Vercel (see `DEPLOY.md`).
- [x] README.md (features, mermaid architecture, stack, setup, engineering notes) + screenshots in docs/. Pushed to github.com/Deepakgoud0/Snip.
- [ ] Live demo link (after Render + Vercel deploy) — add to README + GitHub About

## Deploy config (ready)
Backend on Render (Docker/Bun) via `render.yaml` + `backend/Dockerfile`; env: MONGO_URI, REDIS_URL, JWT_SECRET, BASE_URL, FRONTEND_URL.
Frontend on Vercel (root `frontend`, Vite) + `frontend/vercel.json` (SPA rewrites); env: VITE_API_URL.
Local `.env` currently points at Atlas + Upstash (cloud). Full steps in `DEPLOY.md`.

## Analytics (done)
Backend: `models/Click.ts`, `lib/useragent.ts`, click recording in `routes/redirect.ts`, `GET /api/links/:code/analytics` in `routes/links.ts`.
Frontend: `pages/Analytics.tsx` (Recharts), route `/links/$code` in `router.tsx`, wired from the dashboard row's chart icon.

## Frontend layout (done)
`frontend/src/`: `main.tsx`, `router.tsx` (TanStack Router, `/dashboard` guarded), `index.css` (Throughput tokens + fonts + dark variant),
`lib/` (`api.ts` typed client, `auth.tsx`, `theme.tsx`, `queryClient.ts`),
`components/` (`HopLine`, `Header`, `Wordmark`, `ThemeToggle`, `AuthLayout`),
`pages/` (`Landing`, `Login`, `Register`, `Dashboard`).
Run: `cd frontend && bun dev` (needs backend at :3000). Design direction in `FRONTEND_PLAN.md`.

## Backend layout (done)
`backend/src/`: `index.ts` (Elysia app + swagger at /docs), `db/mongo.ts`, `db/redis.ts`,
`models/Link.ts`, `lib/shortcode.ts` (base62), `routes/links.ts` (create/list), `routes/redirect.ts` (cached `/:code`).
Run: `docker compose up -d` then `cd backend && bun dev`.
