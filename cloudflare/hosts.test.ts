import { describe, expect, it } from "vitest";
import { hostRedirect } from "./hosts.mjs";

describe("hostRedirect", () => {
  it("sends www to the apex with a 308, path and query kept", () => {
    const res = hostRedirect(new URL("https://www.cardondigital.com/es/precios?x=1"));
    expect(res?.status).toBe(308);
    expect(res?.headers.get("location")).toBe("https://cardondigital.com/es/precios?x=1");
  });
  it("leaves every other host alone", () => {
    expect(hostRedirect(new URL("https://cardondigital.com/es"))).toBeNull();
    expect(hostRedirect(new URL("https://vino.cardondigital.com/"))).toBeNull();
  });
});
