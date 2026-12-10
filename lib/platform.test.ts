import { describe, expect, it } from "vitest";
import { countryHeader, platform } from "./platform";

describe("platform", () => {
  it("reads DEPLOY_TARGET=cloudflare first, even with VERCEL set", () => {
    expect(platform({ DEPLOY_TARGET: "cloudflare", VERCEL: "1" })).toBe("cloudflare");
  });
  it("reads VERCEL=1 as vercel", () => {
    expect(platform({ VERCEL: "1" })).toBe("vercel");
  });
  it("is other with neither, and for any other DEPLOY_TARGET value", () => {
    expect(platform({})).toBe("other");
    expect(platform({ DEPLOY_TARGET: "Cloudflare " })).toBe("other");
  });
  it("names each platform's own country header", () => {
    expect(countryHeader("cloudflare")).toBe("cf-ipcountry");
    expect(countryHeader("vercel")).toBe("x-vercel-ip-country");
    expect(countryHeader("other")).toBe("x-vercel-ip-country");
  });
});
