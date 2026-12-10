#!/usr/bin/env node
// cf-unshadow.mjs: remove from .open-next/assets every file a beforeFiles
// rewrite must answer instead (cloudflare/shadowed-assets.mjs, hq-lpqvp.17).
// Reads the build's own routes manifest, so a Cardon build removes nothing
// and a wine build removes Cardon's root art. Run by scripts/cf-deploy.sh
// after the OpenNext build. Exit 0 done, 1 on a rule it cannot judge.
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { shadowedAssets } from "../cloudflare/shadowed-assets.mjs";

const ASSETS = ".open-next/assets";
const manifest = JSON.parse(readFileSync(".next/routes-manifest.json", "utf8"));
const rw = manifest.rewrites;
const beforeFiles = Array.isArray(rw) ? [] : (rw?.beforeFiles ?? []);
let gone;
try {
  gone = shadowedAssets(beforeFiles, (rel) => existsSync(join(ASSETS, rel)));
} catch (e) {
  console.error(String(e.message ?? e));
  process.exit(1);
}
for (const rel of gone) rmSync(join(ASSETS, rel));
console.log(`cf-unshadow: removed ${gone.length ? gone.join(", ") : "nothing"}`);
