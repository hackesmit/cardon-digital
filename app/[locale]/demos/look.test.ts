import { describe, expect, it } from "vitest";
import { lookOf } from "./look";

describe("lookOf", () => {
  it("reads the two directions", () => {
    expect(lookOf({ look: "a" })).toBe("a");
    expect(lookOf({ look: "b" })).toBe("b");
    expect(lookOf({ look: ["b", "a"] })).toBe("b");
  });

  it("leaves today's page for anything else", () => {
    expect(lookOf(undefined)).toBeUndefined();
    expect(lookOf({})).toBeUndefined();
    expect(lookOf({ look: "c" })).toBeUndefined();
    expect(lookOf({ look: "" })).toBeUndefined();
    expect(lookOf({ look: "toString" })).toBeUndefined();
  });
});
