// Simple in-memory rate limiter — adequate for a small internal tool.
// Resets when the Vercel function instance cold-starts (acceptable trade-off).
const store = new Map<string, number[]>();

export function rateLimit(
  key: string,
  max: number,
  windowSecs: number
): { allowed: boolean; retryAfterSecs: number } {
  const now = Date.now();
  const windowMs = windowSecs * 1000;
  const hits = (store.get(key) ?? []).filter(t => now - t < windowMs);

  if (hits.length >= max) {
    const oldest = hits[0];
    const retryAfterSecs = Math.ceil((oldest + windowMs - now) / 1000);
    return { allowed: false, retryAfterSecs };
  }

  hits.push(now);
  store.set(key, hits);
  return { allowed: true, retryAfterSecs: 0 };
}
