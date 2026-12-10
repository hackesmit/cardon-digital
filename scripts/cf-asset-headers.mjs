#!/usr/bin/env node
// cf-asset-headers.mjs: write .open-next/assets/_headers from the build's
// routes manifest (cloudflare/asset-headers.mjs). Run by scripts/cf-deploy.sh
// after the OpenNext build. Exit 0 written, 1 on a rule it cannot translate.
import { readFileSync, writeFileSync } from "node:fs";
import { assetHeaders } from "../cloudflare/asset-headers.mjs";

const manifest = JSON.parse(readFileSync(".next/routes-manifest.json", "utf8"));
try {
  writeFileSync(".open-next/assets/_headers", assetHeaders(manifest.headers ?? []));
} catch (e) {
  console.error(String(e.message ?? e));
  process.exit(1);
}
console.log("cf-asset-headers: wrote .open-next/assets/_headers");
