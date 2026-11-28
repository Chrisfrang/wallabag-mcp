import { createHash, timingSafeEqual } from "node:crypto";
import type { IncomingHttpHeaders } from "node:http";

function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

function firstHeader(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

/** Reads the token a client sent as `Authorization: Bearer <token>` or `X-API-Key: <token>`. */
export function presentedToken(headers: IncomingHttpHeaders): string | undefined {
  const authorization = firstHeader(headers.authorization);
  if (authorization !== undefined) {
    const match = /^Bearer\s+(.+)$/i.exec(authorization.trim());
    if (match?.[1] !== undefined) return match[1].trim();
  }
  const apiKey = firstHeader(headers["x-api-key"]);
  if (apiKey !== undefined && apiKey.trim().length > 0) return apiKey.trim();
  return undefined;
}

/**
 * Compares the client's token with the expected one in constant time.
 * With no expected token configured (loopback use), every request is allowed.
 */
export function isAuthorized(headers: IncomingHttpHeaders, expected: string | undefined): boolean {
  if (expected === undefined) return true;
  const presented = presentedToken(headers);
  if (presented === undefined) return false;
  return timingSafeEqual(digest(presented), digest(expected));
}
