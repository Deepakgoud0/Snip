import { Elysia, t } from "elysia";
import { LinkModel } from "../models/Link";
import { ClickModel } from "../models/Click";
import { redis } from "../db/redis";
import { parseDevice, parseBrowser, parseReferrer } from "../lib/useragent";

const CACHE_TTL_SECONDS = 60 * 60; // 1 hour

export const redirectRoutes = new Elysia().get(
  "/:code",
  async ({ params, headers, set }) => {
    const { code } = params;
    const cacheKey = `link:${code}`;

    // 1) Fast path: Redis cache.
    let url = await redis.get(cacheKey);
    let cacheHit = true;

    // 2) Cache miss: fall back to MongoDB, then warm the cache.
    if (!url) {
      cacheHit = false;
      const link = await LinkModel.findOne({ code }).lean();
      if (!link) {
        set.status = 404;
        return { error: "Short link not found" };
      }
      url = link.url;
      await redis.set(cacheKey, url, "EX", CACHE_TTL_SECONDS);
    }

    // 3) Record analytics without blocking the redirect.
    const ua = headers["user-agent"] ?? "";
    void LinkModel.updateOne({ code }, { $inc: { clicks: 1 } }).catch(() => {});
    void ClickModel.create({
      code,
      referrer: parseReferrer(headers["referer"]),
      device: parseDevice(ua),
      browser: parseBrowser(ua),
    }).catch(() => {});
    void redis.incr(cacheHit ? `hits:${code}` : `misses:${code}`).catch(() => {});

    console.log(`redirect ${code} -> ${url} (${cacheHit ? "cache" : "db"})`);
    return new Response(null, {
      status: 302,
      headers: { Location: url },
    });
  },
  {
    params: t.Object({ code: t.String() }),
  },
);
