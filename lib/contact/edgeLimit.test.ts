import { describe, expect, it, vi } from "vitest";
import { edgeAllowed, type RateLimitBinding } from "./edgeLimit";

function counter(max: number): RateLimitBinding & { keys: string[] } {
  const seen = new Map<string, number>();
  const keys: string[] = [];
  return {
    keys,
    async limit({ key }) {
      keys.push(key);
      const n = (seen.get(key) ?? 0) + 1;
      seen.set(key, n);
      return { success: n <= max };
    },
  };
}

describe("edgeAllowed", () => {
  it("refuses past the binding's limit on Cloudflare, per key", async () => {
    const b = counter(5);
    const results = [];
    for (let i = 0; i < 7; i++) results.push(await edgeAllowed("203.0.113.9", "cloudflare", () => b));
    expect(results).toEqual([true, true, true, true, true, false, false]);
    expect(await edgeAllowed("198.51.100.1", "cloudflare", () => b)).toBe(true);
  });

  it("never calls the binding off Cloudflare", async () => {
    const b = counter(0);
    expect(await edgeAllowed("k", "vercel", () => b)).toBe(true);
    expect(b.keys).toEqual([]);
  });

  it("allows and logs when the binding is missing or throws", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await edgeAllowed("k", "cloudflare", () => undefined)).toBe(true);
    expect(
      await edgeAllowed("k", "cloudflare", () => ({ limit: () => Promise.reject(new Error("down")) })),
    ).toBe(true);
    expect(err).toHaveBeenCalledTimes(2);
    err.mockRestore();
  });
});
