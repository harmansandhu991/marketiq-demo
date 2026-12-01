import { env } from "./env";
const buckets = new Map<string, number[]>();
let last = Date.now();
/** Sliding-window in-memory limiter. Returns retry-after seconds if limited, else 0. */
export function rateLimit(key: string, limit: number, windowMs: number): number {
  if (env.rateLimitDisabled) return 0;
  const t = Date.now();
  if (t - last > 60_000) { last = t; for (const [k, v] of buckets) if (!v.length || t - v[v.length - 1] > 3_600_000) buckets.delete(k); }
  const arr = (buckets.get(key) || []).filter((x) => t - x < windowMs);
  if (arr.length >= limit) { buckets.set(key, arr); return Math.max(1, Math.ceil((windowMs - (t - arr[0])) / 1000)); }
  arr.push(t); buckets.set(key, arr); return 0;
}
export const resetRateLimits = () => buckets.clear();
