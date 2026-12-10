import { describe, expect, it } from "vitest";
import { assetHeaders, IMMUTABLE, WORKERS_DEV } from "./asset-headers.mjs";

const base = { source: "/:path*", has: null, headers: [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
] };
const host = { source: "/:path*", has: [{ type: "host", value: "(?:.+\\.)?(?:vercel\\.app|workers\\.dev)" }],
  headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] };

describe("assetHeaders", () => {
  it("puts the unconditional rule on every asset", () => {
    expect(assetHeaders([base])).toContain("/*\n  Strict-Transport-Security: max-age=63072000; includeSubDomains\n  X-Content-Type-Options: nosniff");
  });
  it("puts the workers.dev noindex rule on the workers.dev host only", () => {
    expect(assetHeaders([base, host])).toContain(`${WORKERS_DEV}\n  X-Robots-Tag: noindex, nofollow`);
  });
  it("caches /_next/static for a year, immutable", () => {
    expect(assetHeaders([])).toBe(`/_next/static/*\n  Cache-Control: ${IMMUTABLE}\n`);
  });
  it("throws on a rule shape it cannot translate", () => {
    expect(() => assetHeaders([{ ...base, source: "/es/:path*" }])).toThrow(/unsupported source/);
    expect(() => assetHeaders([{ ...base, has: [{ type: "cookie", value: "x" }] }])).toThrow(/unsupported condition/);
    expect(() => assetHeaders([{ ...base, missing: [{ type: "host" }] }])).toThrow(/missing/);
    expect(() => assetHeaders([{ ...base, has: [{ type: "host", value: "example\\.com" }] }])).toThrow(/unsupported condition/);
  });
  it("refuses a header value with a newline", () => {
    expect(() => assetHeaders([{ ...base, headers: [{ key: "X", value: "a\n/evil" }] }])).toThrow(/newline/);
  });
});
