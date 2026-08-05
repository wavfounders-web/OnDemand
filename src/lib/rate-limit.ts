/**
 * Minimal in-memory rate limiter. Good enough to blunt casual abuse of the
 * magic-link endpoint during the MVP/demo phase.
 *
 * Known limitation: state is per server instance and resets on cold start/
 * redeploy, so it does NOT provide real protection on a multi-instance
 * serverless deployment (e.g. Vercel). Before a real public launch, replace
 * this with a shared store (Upstash Redis, etc.) so limits hold across
 * instances.
 */
const attempts = new Map<string, number[]>();

export function isRateLimited(key: string, maxAttempts: number, windowMs: number): boolean {
  const now = Date.now();
  const history = (attempts.get(key) ?? []).filter((timestamp) => now - timestamp < windowMs);

  if (history.length >= maxAttempts) {
    attempts.set(key, history);
    return true;
  }

  history.push(now);
  attempts.set(key, history);
  return false;
}
