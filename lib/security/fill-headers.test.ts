import { describe, expect, it } from "vitest";
import { fillHeaders } from "./fill-headers.mjs";

const ALL = "^(?:/((?:[^/]+?)(?:/(?:[^/]+?))*))?(?:/)?$";
const rules = [
  {
    regex: ALL,
    has: null,
    headers: [
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
      { key: "X-Content-Type-Options", value: "nosniff" },
    ],
  },
  {
    regex: ALL,
    has: [{ type: "host", value: "(?:.+\\.)?(?:vercel\\.app|workers\\.dev)" }],
    headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
  },
  { regex: ALL, has: [{ type: "cookie", value: "x" }], headers: [{ key: "X-Cookie", value: "1" }] },
];

describe("fillHeaders", () => {
  it("adds the static headers to a redirect that has none", () => {
    const h = new Headers({ location: "/es" });
    fillHeaders(h, rules, new URL("https://cardondigital.com/"));
    expect(h.get("strict-transport-security")).toBe("max-age=63072000; includeSubDomains");
    expect(h.get("x-content-type-options")).toBe("nosniff");
    expect(h.get("x-robots-tag")).toBeNull();
  });

  it("adds noindex on a workers.dev host only", () => {
    const h = new Headers();
    fillHeaders(h, rules, new URL("https://cardon-digital.x.workers.dev/precios"));
    expect(h.get("x-robots-tag")).toBe("noindex, nofollow");
  });

  it("never replaces a header the response already has", () => {
    const h = new Headers({ "X-Content-Type-Options": "custom" });
    expect(fillHeaders(h, rules, new URL("https://cardondigital.com/es"))).not.toContain("X-Content-Type-Options");
    expect(h.get("x-content-type-options")).toBe("custom");
  });

  it("skips a rule with a condition it does not understand", () => {
    const h = new Headers();
    fillHeaders(h, rules, new URL("https://cardondigital.com/es"));
    expect(h.get("x-cookie")).toBeNull();
  });
});
