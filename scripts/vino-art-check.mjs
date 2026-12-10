#!/usr/bin/env node
// vino-art-check.mjs: prove a wine origin answers Cardon's root art paths
// with its own art (bead hq-lpqvp.17, cloudflare/shadowed-assets.mjs).
//
//   node scripts/vino-art-check.mjs [origin]   (default https://vino.cardondigital.com)
//
// For each VINO_ART_REWRITES rule it fetches the root path and the
// /brand-art file it rewrites to and compares the bytes. Exit 0 when all
// match, 1 on a mismatch or a failed fetch.
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { VINO_ART_REWRITES } from "../next.config.mjs";

const md5 = (buf) => createHash("md5").update(buf).digest("hex").slice(0, 12);

/** One row per rule: both digests and whether the root path serves the wine art. */
export async function checkArt(origin, fetchBytes) {
  const rows = [];
  for (const { source, destination } of VINO_ART_REWRITES) {
    const [a, b] = await Promise.all([fetchBytes(origin + source), fetchBytes(origin + destination)]);
    const ok = a.status === 200 && b.status === 200 && md5(a.body) === md5(b.body);
    rows.push({ source, destination, root: md5(a.body), art: md5(b.body), status: a.status, ok });
  }
  return rows;
}

async function fetchBytes(url) {
  const res = await fetch(url, { headers: { "user-agent": "cardon-vino-art/1" } });
  return { status: res.status, body: Buffer.from(await res.arrayBuffer()) };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const origin = (process.argv[2] ?? "https://vino.cardondigital.com").replace(/\/$/, "");
  const rows = await checkArt(origin, fetchBytes);
  for (const r of rows) console.log(`${r.ok ? "OK  " : "BAD "} ${r.status} ${r.source} ${r.root} vs ${r.destination} ${r.art}`);
  process.exit(rows.every((r) => r.ok) ? 0 : 1);
}
