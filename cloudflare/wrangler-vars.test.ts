import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

/* The CSP blocks on production only while this var is here: wrangler deploy
   replaces the Worker's vars with the file's, so dropping the line silently
   takes the site back to Report-Only (hq-fnhrj.14, hq-fnhrj.25). Vars are not
   inherited, so each Worker needs its own. */
const text = readFileSync("wrangler.jsonc", "utf8").replace(/^\s*\/\/.*$/gm, "");
const config = JSON.parse(text);

it.each([
  ["cardon-digital", config],
  ["cardon-vino", config.env.vino],
])("the %s Worker enforces the CSP", (name, worker) => {
  expect(worker.name).toBe(name);
  expect(worker.vars.CSP_ENFORCE).toBe("1");
});
