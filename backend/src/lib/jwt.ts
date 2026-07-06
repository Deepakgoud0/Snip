import { createHmac, timingSafeEqual } from "crypto";

// Self-implemented HS256 JWT (no external library) — signing + verification,
// with expiry and a timing-safe signature comparison.
const SECRET = process.env.JWT_SECRET ?? "dev-secret-change-me";
const HEADER = { alg: "HS256", typ: "JWT" };

export interface JwtPayload {
  sub: string; // user id
  email: string;
  iat: number;
  exp: number;
}

function b64url(input: string): string {
  return Buffer.from(input).toString("base64url");
}

function sign(data: string): string {
  return createHmac("sha256", SECRET).update(data).digest("base64url");
}

export function signToken(
  data: { sub: string; email: string },
  expiresInSec = 60 * 60 * 24 * 7, // 7 days
): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: JwtPayload = { ...data, iat: now, exp: now + expiresInSec };
  const header = b64url(JSON.stringify(HEADER));
  const body = b64url(JSON.stringify(payload));
  return `${header}.${body}.${sign(`${header}.${body}`)}`;
}

export function verifyToken(token: string): JwtPayload | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;

  const expected = sign(`${header}.${body}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(body, "base64url").toString(),
    ) as JwtPayload;
    if (payload.exp && Math.floor(Date.now() / 1000) > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}
