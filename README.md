# 🔗 Snip — URL shortener with analytics

Shorten a link, then watch it work. Snip is a full-stack URL shortener with **Redis-cached redirects**, **self-implemented JWT auth**, and a **click-analytics dashboard** (traffic over time, referrers, devices, and a live cache-hit ratio).

**Live demo:** **[snip-pj53.vercel.app](https://snip-pj53.vercel.app)** · **Stack:** Bun · Elysia · MongoDB · Redis · React 19 · TypeScript

> Note: the API is on Render's free tier, which sleeps after ~15 min idle — the first request may take ~30s to wake, then it's fast.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-000000?logo=bun&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?logo=redis&logoColor=white)

---

## Screenshots

| Landing | Dashboard | Analytics |
|---|---|---|
| ![Landing](docs/landing.png) | ![Dashboard](docs/dashboard.png) | ![Analytics](docs/analytics.png) |

## Features
- **Short links** — base62 codes with collision-safe generation.
- **Fast redirects** — hot lookups served from **Redis**, falling back to MongoDB and warming the cache (1h TTL).
- **Auth** — register/login with **hand-rolled HS256 JWT** and `argon2` password hashing (`Bun.password`); links are scoped to their owner.
- **Analytics** — every redirect is recorded and aggregated with **MongoDB pipelines**: clicks over time, top referrers, device breakdown, plus a **real cache-hit ratio** tracked in Redis.
- **Polished UX** — dark mode, responsive, loading/empty states, optimistic UI, keyboard-accessible, reduced-motion aware.

## Architecture
```mermaid
flowchart LR
  V[Visitor] -->|GET /:code| API
  UI[React dashboard<br/>Vercel] -->|REST + JWT| API[Elysia API<br/>Render]
  API -->|cache hit/miss| R[(Upstash Redis)]
  API -->|links, users, clicks| M[(MongoDB Atlas)]
  API -->|302| V
```

**Redirect path:** `GET /:code` → check Redis → on miss, read MongoDB and warm the cache → record the click + increment Redis hit/miss counters (non-blocking) → `302`.

## Tech stack
| Layer | Tech |
|---|---|
| Backend | Bun, Elysia, TypeScript, Mongoose |
| Database | MongoDB (Atlas) |
| Cache | Redis (Upstash) |
| Frontend | React 19, Vite, Tailwind CSS v4, TanStack Router + Query, Recharts, Framer Motion |
| Auth | Self-implemented JWT (HS256) + `Bun.password` (argon2) |
| Deploy | Render (API, Docker) · Vercel (frontend) |

## Getting started (local)
Requires **Bun** and **Docker**.

```bash
# 1. Start MongoDB + Redis
docker compose up -d

# 2. Backend
cd backend
cp .env.example .env
bun install
bun dev            # http://localhost:3000  (Swagger at /docs)

# 3. Frontend (new terminal)
cd frontend
cp .env.example .env
bun install
bun dev            # http://localhost:5173
```

## Deployment
Free-tier deploy on **Render** (backend) + **Vercel** (frontend), backed by **MongoDB Atlas** + **Upstash Redis**. Step-by-step in [DEPLOY.md](DEPLOY.md).

## Engineering notes
- **Caching is real, not decorative** — the analytics page surfaces the live Redis hit ratio (`served from Redis` vs `from MongoDB`).
- **JWT implemented from scratch** — HS256 sign/verify with a timing-safe signature check and expiry, rather than a library.
- **Analytics via aggregation pipelines** — clicks-over-time / referrers / devices are computed in MongoDB, not in app code.
- **Typed end to end** — TypeScript across backend and frontend; strict, no `any`.
