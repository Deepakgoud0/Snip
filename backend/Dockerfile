# Snip API — Bun + Elysia
FROM oven/bun:1-alpine AS base
WORKDIR /app

# Install production dependencies (cached layer)
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile --production

# App source
COPY . .

ENV NODE_ENV=production
# Render injects PORT; the app reads process.env.PORT.
EXPOSE 3000

CMD ["bun", "run", "src/index.ts"]
