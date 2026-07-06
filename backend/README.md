# Snip — Backend

URL shortener API. **Bun + Elysia + TypeScript**, MongoDB (Mongoose), Redis (ioredis).

## Run locally
```bash
# 1. Start MongoDB + Redis (from repo root)
docker compose up -d

# 2. Install deps
bun install

# 3. Copy env and run
cp .env.example .env
bun dev            # http://localhost:3000  (Swagger docs at /docs)
```

## Endpoints
| Method | Path            | Description                              |
|--------|-----------------|------------------------------------------|
| GET    | `/health`       | Health check                             |
| POST   | `/api/links`    | Create a short link — body `{ "url": "https://..." }` |
| GET    | `/api/links`    | List recent links                        |
| GET    | `/:code`        | Redirect to the original URL (Redis-cached) |
| GET    | `/docs`         | Swagger UI                               |

## How the redirect caching works
1. `GET /:code` first checks **Redis** (`link:<code>`).
2. On a miss, it reads **MongoDB**, then warms the cache (1h TTL).
3. Click count is incremented without blocking the redirect.

Server logs each redirect as `(db)` or `(cache)` so you can see cache hits.

## Deploy (later)
Point `MONGO_URI` at MongoDB Atlas and `REDIS_URL` at Upstash (`rediss://...`),
set `BASE_URL` to your public URL, and deploy on Render.
