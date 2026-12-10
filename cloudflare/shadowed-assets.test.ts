import { describe, expect, it } from "vitest";
import { shadowedAssets } from "./shadowed-assets.mjs";
import { VINO_ART_REWRITES } from "../next.config.mjs";

const all = () => true;

describe("shadowedAssets", () => {
  it("removes every wine root art file the build wrote (hq-lpqvp.17)", () => {
    expect(shadowedAssets(VINO_ART_REWRITES, all).sort()).toEqual(
      ["apple-icon.png", "favicon.ico", "icon.svg", "og.png"],
    );
  });
  it("leaves the assets alone when there is no rewrite (the Cardon build)", () => {
    expect(shadowedAssets([], all)).toEqual([]);
  });
  it("skips a rewritten path with no asset behind it", () => {
    expect(shadowedAssets([{ source: "/og.png", destination: "/x" }], () => false)).toEqual([]);
  });
  it("throws on a source it cannot map to one file", () => {
    expect(() => shadowedAssets([{ source: "/:path*", destination: "/x" }], all)).toThrow(/unsupported source/);
    expect(() => shadowedAssets([{ source: "/a/../b", destination: "/x" }], all)).toThrow(/unsupported source/);
  });
  it("throws on a conditional rewrite", () => {
    const has = [{ type: "host", value: "x" }];
    expect(() => shadowedAssets([{ source: "/og.png", destination: "/x", has }], all)).toThrow(/has\/missing/);
  });
});
