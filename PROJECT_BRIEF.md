# Project Brief — "Snip": URL Shortener with Analytics

A portfolio project to demonstrate full-stack skills end-to-end, deployed by the author on **free infrastructure** (no AWS account required). Chosen because it reinforces exactly the skills on the resume: **Redis caching, JWT auth, MongoDB, API design, React frontend, and self-owned deployment.**

---

## Goals
- Prove: caching, auth, REST API design, data modeling, a real frontend, and CI/CD deploy.
- Be **defensible in interviews** — every feature is something the author built and can explain.
- Cost: **$0.** Live demo link + clean README are as important as the features.

## Free stack (no credit card needed)
| Layer | Service | Notes |
|---|---|---|
| Backend (Node/Elysia + TypeScript) | **Render** free web service | GitHub auto-deploy; sleeps after 15 min idle (~30s cold start) — fine for demo |
| Database | **MongoDB Atlas M0** | 512 MB, free forever; connect via Compass too |
| Cache | **Upstash Redis** | Serverless, free tier — keeps the Redis-caching story |
| Frontend (React + Vite + Tailwind) | **Vercel** or **Netlify** | Free, GitHub auto-deploy, live URL |
| Auth | **JWT** (self-implemented) | Optional: Clerk/Firebase free tier for Google login |

## Features
### MVP
- [ ] Create short link: base62 short-code generation, store mapping in Mongo.
- [ ] Redirect `GET /:code` → original URL (301/302).
- [ ] **Redis cache** on hot lookups; demonstrate cache-hit vs. DB-hit (log/metric).
- [ ] **JWT auth**: register/login; users manage only their own links.
- [ ] Rate limiting on create + redirect.
- [ ] Click tracking: increment count, store timestamp + referrer + user-agent.

### The "wow" (differentiator)
- [ ] **Analytics dashboard** (React + Recharts): clicks over time, top referrers, device/geo breakdown.
- [ ] Custom aliases + link expiry.
- [ ] Copy-to-clipboard, QR code for each link.

## Suggested structure
```
mine/
  backend/        # Elysia + TypeScript API
    src/
      routes/     # auth, links, redirect, analytics
      models/     # mongoose: User, Link, Click
      lib/        # redis client, jwt, shortcode gen
      middleware/ # auth guard, rate limit
    package.json
  frontend/       # Vite + React + Tailwind
    src/
      pages/      # login, dashboard, link detail
      components/ # charts, link table, forms
      lib/        # api client, auth context
    package.json
  README.md       # overview + architecture diagram + live demo link
```

## Build order (≈2 weekends)
1. **Backend core** — Mongo models, shortcode + redirect, Redis cache.
2. **Auth** — JWT register/login, protect link routes.
3. **Analytics API** — click logging + aggregation endpoints.
4. **Frontend** — auth flow, create-link UI, link table.
5. **Dashboard** — charts (Recharts) from analytics endpoints.
6. **Deploy** — Render (backend) + Vercel (frontend); wire env vars for Atlas + Upstash.
7. **Polish** — README, architecture diagram, screenshots, live demo link.

## Resume bullet this earns
> Built and deployed a full-stack URL shortener (Node/Elysia, MongoDB Atlas, Upstash Redis) with JWT auth, cached redirects, rate limiting, and a React analytics dashboard; auto-deployed via Render + Vercel.

## Notes / constraints
- Free-tier only; keep secrets in `.env` (never commit them).
- Author handles all git manually.
- Keep it interview-defensible: no feature you can't explain.
