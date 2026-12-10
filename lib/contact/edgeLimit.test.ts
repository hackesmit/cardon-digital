import { describe, expect, it, vi } from "vitest";
import { edgeHit, type EdgeLimiter } from "./edgeLimit";
import { RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS } from "./rateLimit";

/** Stands in for the Durable Object: one window per key. */
function counter(): EdgeLimiter & { calls: unknown[][] } {
  const seen = new Map<string, number>();
  const calls: unknown[][] = [];
  const fn = (async (key: string, max: number, windowMs: number) => {
    calls.push([key, max, windowMs]);
    const n = (seen.get(key) ?? 0) + 1;
    seen.set(key, n);
    return n > max ? { allowed: false, retryAfter: 600 } : { allowed: true, retryAfter: 0 };
  }) as EdgeLimiter & { calls: unknown[][] };
  fn.calls = calls;
  return fn;
}

describe("edgeHit", () => {
  it("refuses past the limit on Cloudflare, per key, with the memory limiter's numbers", async () => {
    const c = counter();
    const results = [];
    for (let i = 0; i < 7; i++) results.push((await edgeHit("203.0.113.9", "cloudflare", () => c)).allowed);
    expect(results).toEqual([true, true, true, true, true, false, false]);
    expect((await edgeHit("198.51.100.1", "cloudflare", () => c)).allowed).toBe(true);
    expect(c.calls[0]).toEqual(["203.0.113.9", RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS]);
  });

  it("never calls the limiter off Cloudflare", async () => {
    const c = counter();
    expect((await edgeHit("k", "vercel", () => c)).allowed).toBe(true);
    expect(c.calls).toEqual([]);
  });

  it("allows and logs when the binding is missing or throws", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await edgeHit("k", "cloudflare", () => undefined)).allowed).toBe(true);
    expect((await edgeHit("k", "cloudflare", () => () => Promise.reject(new Error("down")))).allowed).toBe(true);
    expect(err).toHaveBeenCalledTimes(2);
    err.mockRestore();
  });
});
