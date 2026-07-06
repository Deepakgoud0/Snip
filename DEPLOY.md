# Deploying Snip (free tier)

Backend → **Render** (Docker). Frontend → **Vercel**. Database → **MongoDB Atlas**. Cache → **Upstash Redis**.
All free. Render's free web service sleeps after ~15 min idle (first request after that takes ~30s to wake).

Prereqms: Atlas connection string (`MONGO_URI`) and Upstash URL (`REDIS_URL`) — you already have both.
Make sure Atlas **Network Access** allows `0.0.0.0/0` (Render's IPs are dynamic).

---

## 1. Push the repo to GitHub
This repo must be on your personal GitHub first (you handle git):
```bash
cd /Users/deepak/dev/project/mine
git init && git add . && git commit -m "Snip: URL shortener with analytics"
git branch -M main
git remote add origin git@github.com:deepakgoud0/snip.git
git remote -v      # confirm it's YOUR account
git push -u origin main
```
✅ Double-check `.env` files are **not** in the commit (they're gitignored).

## 2. Backend → Render
1. [dashboard.render.com](https://dashboard.render.com) → **New + → Blueprint** → connect your `snip` repo.
   Render reads `render.yaml` and creates the `snip-api` web service (Docker).
2. When prompted, fill the env vars:
   | Key | Value |
   |-----|-------|
   | `MONGO_URI` | your Atlas string (`mongodb+srv://…/snip?...`) |
   | `REDIS_URL` | your Upstash string (`rediss://…`) |
   | `JWT_SECRET` | a long random string (e.g. run `openssl rand -hex 32`) |
   | `BASE_URL` | leave blank for now — set after deploy (step 4) |
   | `FRONTEND_URL` | leave blank for now — set after Vercel (step 4) |
3. Deploy. When it's live you'll get a URL like `https://snip-api.onrender.com`.
   Test it: open `https://snip-api.onrender.com/health` → `{"status":"ok"}`.

> Not using the Blueprint? New + → **Web Service** → repo → Runtime **Docker**, Root Directory `backend`, Health Check Path `/health`, then add the same env vars.

## 3. Frontend → Vercel
1. [vercel.com](https://vercel.com) → **Add New → Project** → import your `snip` repo.
2. **Root Directory:** `frontend`. Vercel auto-detects Vite (build `bun run build`, output `dist`). `vercel.json` handles SPA routing.
3. **Environment Variable:**
   | Key | Value |
   |-----|-------|
   | `VITE_API_URL` | your Render URL, e.g. `https://snip-api.onrender.com` |
4. Deploy → you get a URL like `https://snip-xxx.vercel.app`.

## 4. Connect the two (important)
Back in **Render → snip-api → Environment**, set and save (triggers a redeploy):
- `BASE_URL` = your **Render** URL (so short links resolve correctly) — `https://snip-api.onrender.com`
- `FRONTEND_URL` = your **Vercel** URL (locks CORS) — `https://snip-xxx.vercel.app`

## 5. Verify
- Open your Vercel URL → register → create a link → click it → check analytics.
- Short links look like `https://snip-api.onrender.com/<code>`.

## Done
Put the **Vercel URL** on your resume/GitHub. Add it to the repo's About + README.

### Note on short links
Short URLs use the backend domain (`snip-api.onrender.com/<code>`) since redirects are served by the API. That's expected. A custom domain can be added later on either host (free).
