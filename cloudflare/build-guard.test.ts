import { describe, expect, it } from "vitest";
import { assertCloudflareBuild } from "./build-guard.mjs";

describe("assertCloudflareBuild", () => {
  it("passes a build with DEPLOY_TARGET=cloudflare inlined", () => {
    expect(() => assertCloudflareBuild({ config: { env: { DEPLOY_TARGET: "cloudflare" } } })).not.toThrow();
  });
  it("refuses a build without it", () => {
    expect(() => assertCloudflareBuild({ config: { env: { DEPLOY_TARGET: "" } } })).toThrow(/cf-deploy\.sh/);
    expect(() => assertCloudflareBuild({ config: {} })).toThrow(/null/);
    expect(() => assertCloudflareBuild(undefined as never)).toThrow();
  });
});
