import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { swagger } from "@elysiajs/swagger";
import { connectMongo } from "./db/mongo";
import "./db/redis"; // establishes the Redis connection on import
import { authRoutes } from "./routes/auth";
import { linkRoutes } from "./routes/links";
import { redirectRoutes } from "./routes/redirect";

const PORT = Number(process.env.PORT ?? 3000);

// In production, set FRONTEND_URL (comma-separated origins) to lock CORS to
// your deployed frontend. Unset (local dev) → allow all origins.
const FRONTEND_URL = process.env.FRONTEND_URL;
const corsOrigin = FRONTEND_URL
  ? FRONTEND_URL.split(",").map((o) => o.trim())
  : true;

await connectMongo(process.env.MONGO_URI ?? "mongodb://localhost:27017/snip");

const app = new Elysia()
  .use(cors({ origin: corsOrigin }))
  .use(swagger({ path: "/docs" }))
  .get("/health", () => ({ status: "ok" }))
  .use(authRoutes)
  .use(linkRoutes)
  // Catch-all redirect (/:code) is mounted last so it never shadows the
  // static routes above.
  .use(redirectRoutes)
  .listen(PORT);

console.log(`🔗 Snip API running at http://localhost:${PORT}  (docs: /docs)`);

export type App = typeof app;
