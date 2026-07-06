import { Elysia } from "elysia";
import { verifyToken } from "../lib/jwt";

// Scoped guard: derives `userId`/`userEmail` from the Bearer token and rejects
// unauthenticated requests. Apply with `.use(requireAuth)` on protected groups.
export const requireAuth = new Elysia({ name: "require-auth" })
  .derive({ as: "scoped" }, ({ headers }) => {
    const header = headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
    const payload = token ? verifyToken(token) : null;
    return {
      userId: payload?.sub ?? null,
      userEmail: payload?.email ?? null,
    };
  })
  .onBeforeHandle({ as: "scoped" }, ({ userId, set }) => {
    if (!userId) {
      set.status = 401;
      return { error: "Unauthorized" };
    }
  });
