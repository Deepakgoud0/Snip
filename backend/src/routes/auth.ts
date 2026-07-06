import { Elysia, t } from "elysia";
import { UserModel } from "../models/User";
import { signToken } from "../lib/jwt";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const authRoutes = new Elysia({ prefix: "/api/auth" })
  .post(
    "/register",
    async ({ body, set }) => {
      const email = body.email.toLowerCase().trim();
      if (!EMAIL_RE.test(email)) {
        set.status = 400;
        return { error: "Invalid email address" };
      }
      if (await UserModel.exists({ email })) {
        set.status = 409;
        return { error: "Email already registered" };
      }
      const passwordHash = await Bun.password.hash(body.password);
      const user = await UserModel.create({ email, passwordHash });
      set.status = 201;
      return {
        token: signToken({ sub: user.id, email }),
        user: { id: user.id, email },
      };
    },
    {
      body: t.Object({
        email: t.String({ minLength: 3 }),
        password: t.String({
          minLength: 8,
          error: "Password must be at least 8 characters",
        }),
      }),
    },
  )
  .post(
    "/login",
    async ({ body, set }) => {
      const email = body.email.toLowerCase().trim();
      const user = await UserModel.findOne({ email });
      if (!user || !(await Bun.password.verify(body.password, user.passwordHash))) {
        set.status = 401;
        return { error: "Invalid email or password" };
      }
      return {
        token: signToken({ sub: user.id, email }),
        user: { id: user.id, email },
      };
    },
    {
      body: t.Object({
        email: t.String(),
        password: t.String(),
      }),
    },
  );
