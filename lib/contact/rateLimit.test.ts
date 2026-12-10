import { describe, expect, it } from "vitest";
import { clientKey } from "./rateLimit";

const h = (init: Record<string, string>) => new Headers(init);

describe("clientKey on Cloudflare", () => {
  it("uses cf-connecting-ip, which Cloudflare writes itself", () => {
    expect(
      clientKey(h({ "cf-connecting-ip": "203.0.113.9", "x-forwarded-for": "1.1.1.1" }), "cloudflare"),
    ).toBe("203.0.113.9");
  });
  it("ignores a forged x-vercel-forwarded-for: rotating it cannot change the key", () => {
    const a = clientKey(h({ "cf-connecting-ip": "203.0.113.9", "x-vercel-forwarded-for": "10.0.0.1" }), "cloudflare");
    const b = clientKey(h({ "cf-connecting-ip": "203.0.113.9", "x-vercel-forwarded-for": "10.0.0.2" }), "cloudflare");
    expect(a).toBe("203.0.113.9");
    expect(b).toBe(a);
  });
  it("falls back to the nearest x-forwarded-for hop without cf-connecting-ip", () => {
    expect(clientKey(h({ "x-forwarded-for": "9.9.9.9, 198.51.100.7" }), "cloudflare")).toBe("198.51.100.7");
  });
});

describe("clientKey on Vercel and elsewhere (today's behavior)", () => {
  it("prefers x-vercel-forwarded-for", () => {
    expect(
      clientKey(h({ "x-vercel-forwarded-for": "198.51.100.1", "x-forwarded-for": "9.9.9.9, 1.2.3.4" }), "vercel"),
    ).toBe("198.51.100.1");
  });
  it("does not trust cf-connecting-ip off Cloudflare, where a caller can set it", () => {
    expect(
      clientKey(h({ "cf-connecting-ip": "10.0.0.1", "x-forwarded-for": "9.9.9.9, 1.2.3.4" }), "vercel"),
    ).toBe("1.2.3.4");
  });
  it("answers unknown with no address header", () => {
    expect(clientKey(h({}), "other")).toBe("unknown");
  });
});
