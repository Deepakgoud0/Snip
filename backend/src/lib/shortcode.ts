import { randomBytes } from "crypto";

const ALPHABET =
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"; // base62

// Random base62 code. 7 chars ≈ 62^7 ≈ 3.5e12 combinations — collisions are
// vanishingly rare, and the caller retries on the off chance one occurs.
export function generateCode(length = 7): string {
  const bytes = randomBytes(length);
  let code = "";
  for (let i = 0; i < length; i++) {
    code += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return code;
}
