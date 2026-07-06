import { Redis } from "ioredis";

// ioredis handles both redis:// (local) and rediss:// (Upstash TLS) URLs.
export const redis = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379");

redis.on("connect", () => console.log("✓ Redis connected"));
redis.on("error", (err) => console.error("Redis error:", err.message));
