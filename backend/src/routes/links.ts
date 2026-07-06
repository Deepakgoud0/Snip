import { Elysia, t } from "elysia";
import { LinkModel } from "../models/Link";
import { ClickModel } from "../models/Click";
import { redis } from "../db/redis";
import { generateCode } from "../lib/shortcode";
import { requireAuth } from "../middleware/auth";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";

export const linkRoutes = new Elysia({ prefix: "/api/links" })
  .use(requireAuth)
  .post(
    "/",
    async ({ body, userId, set }) => {
      // Validate it's a real, absolute http(s) URL.
      let parsed: URL;
      try {
        parsed = new URL(body.url);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          throw new Error("bad protocol");
        }
      } catch {
        set.status = 400;
        return { error: "A valid http(s) URL is required" };
      }

      // Generate a unique code, retrying on the rare collision.
      let code = generateCode();
      for (let i = 0; i < 5 && (await LinkModel.exists({ code })); i++) {
        code = generateCode();
      }

      const link = await LinkModel.create({
        code,
        url: parsed.toString(),
        owner: userId,
      });
      set.status = 201;
      return {
        code: link.code,
        url: link.url,
        clicks: link.clicks,
        shortUrl: `${BASE_URL}/${link.code}`,
        createdAt: link.createdAt,
      };
    },
    {
      body: t.Object({
        url: t.String({ minLength: 1 }),
      }),
    },
  )
  .get("/", async ({ userId }) => {
    return LinkModel.find({ owner: userId })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
  })
  .get(
    "/:code/analytics",
    async ({ params, userId, set }) => {
      const { code } = params;

      // Owner-scoped: only the link's owner can see its analytics.
      const link = await LinkModel.findOne({ code, owner: userId }).lean();
      if (!link) {
        set.status = 404;
        return { error: "Link not found" };
      }

      const since = new Date(Date.now() - 29 * 24 * 60 * 60 * 1000); // 30-day window

      const [overTime, referrers, devices, hits, misses] = await Promise.all([
        ClickModel.aggregate<{ _id: string; count: number }>([
          { $match: { code, createdAt: { $gte: since } } },
          {
            $group: {
              _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ]),
        ClickModel.aggregate<{ _id: string; count: number }>([
          { $match: { code } },
          { $group: { _id: "$referrer", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 8 },
        ]),
        ClickModel.aggregate<{ _id: string; count: number }>([
          { $match: { code } },
          { $group: { _id: "$device", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
        redis.get(`hits:${code}`),
        redis.get(`misses:${code}`),
      ]);

      const h = Number(hits ?? 0);
      const m = Number(misses ?? 0);

      return {
        code: link.code,
        url: link.url,
        clicks: link.clicks,
        createdAt: link.createdAt,
        overTime: overTime.map((d) => ({ date: d._id, count: d.count })),
        referrers: referrers.map((r) => ({ referrer: r._id, count: r.count })),
        devices: devices.map((d) => ({ device: d._id, count: d.count })),
        cache: { hits: h, misses: m, ratio: h + m ? h / (h + m) : 0 },
      };
    },
    {
      params: t.Object({ code: t.String() }),
    },
  );
