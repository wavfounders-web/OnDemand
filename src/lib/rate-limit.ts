import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Best-effort client IP for rate-limiting unauthenticated endpoints (no user
 * ID to key on). Trusts the first hop's x-forwarded-for entry, which is fine
 * for throttling abuse -- it doesn't need to be spoof-proof, just expensive
 * enough for a casual scripted enumeration attempt to bother working around.
 */
export function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();
  return "unknown";
}

/**
 * Postgres-backed fixed-window rate limiter, using the RateLimitAttempt table.
 * Backed by the same Postgres instance every server instance already talks
 * to, so limits hold across serverless cold starts and multiple instances
 * (unlike a per-process in-memory Map).
 *
 * The INSERT ... ON CONFLICT is a single atomic statement, so concurrent
 * requests for the same key can't race past each other to both read a
 * pre-increment count.
 *
 * Fixed-window, not sliding-log: once a key's window opens, its count only
 * resets when a request arrives after that window has fully elapsed. This
 * allows a short burst at the window boundary that a sliding-log wouldn't,
 * a standard, accepted trade-off for this kind of abuse throttling.
 */
export async function isRateLimited(key: string, maxAttempts: number, windowMs: number): Promise<boolean> {
  const rows = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimitAttempt" (key, count, "windowStart")
    VALUES (${key}, 1, now())
    ON CONFLICT (key) DO UPDATE SET
      count = CASE
        WHEN "RateLimitAttempt"."windowStart" < now() - (interval '1 millisecond' * ${windowMs})
          THEN 1
        ELSE "RateLimitAttempt".count + 1
      END,
      "windowStart" = CASE
        WHEN "RateLimitAttempt"."windowStart" < now() - (interval '1 millisecond' * ${windowMs})
          THEN now()
        ELSE "RateLimitAttempt"."windowStart"
      END
    RETURNING count
  `;

  const count = rows[0]?.count ?? 1;
  return count > maxAttempts;
}
