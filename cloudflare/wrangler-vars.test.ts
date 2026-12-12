import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

/* The CSP blocks on production only while this var is here: wrangler deploy
   replaces the Worker's vars with the file's, so dropping the line silently
   takes cardondigital.com back to Report-Only (hq-fnhrj.14). */
it("the cardondigital.com Worker enforces the CSP", () => {
  const text = readFileSync("wrangler.jsonc", "utf8").replace(/^\s*\/\/.*$/gm, "");
  const config = JSON.parse(text);
  expect(config.name).toBe("cardon-digital");
  expect(config.vars.CSP_ENFORCE).toBe("1");
});
