import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { checkArt } from "./vino-art-check.mjs";

const fake = (map) => async (url) => ({ status: 200, body: Buffer.from(map(new URL(url).pathname)) });

describe("checkArt", () => {
  it("passes when every root path serves its /brand-art bytes", async () => {
    const rows = await checkArt("https://x.example", fake((p) => {
      const to = { "/og.png": "/brand-art/og.png", "/icon.svg": "/brand-art/icon-192.png",
        "/favicon.ico": "/brand-art/icon-48.png", "/apple-icon.png": "/brand-art/apple-icon.png" };
      return to[p] ?? p;
    }));
    assert.equal(rows.length, 4);
    assert.ok(rows.every((r) => r.ok));
  });
  it("fails a root path that serves other bytes (Cardon's card)", async () => {
    const rows = await checkArt("https://x.example", fake((p) => p));
    assert.ok(!rows.some((r) => r.ok));
  });
});
