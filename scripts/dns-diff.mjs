#!/usr/bin/env node
/**
 * dns-diff.mjs: prove the public DNS answers for cardondigital.com match the
 * record list captured from Namecheap before the zone moved to Cloudflare
 * (bead hq-lpqvp.13, docs/dns/cardondigital.com.json).
 *
 *   node scripts/dns-diff.mjs [records.json] [--skip-web]
 *
 * It asks two public DNS-over-HTTPS resolvers (Google and Cloudflare), since
 * hqbox cannot reach port 53 outside its own resolver. Each record in the file
 * must appear in both answers. --skip-web leaves out the apex A and the www
 * CNAME, which point at the Cloudflare Worker after the cutover and no longer
 * equal the Vercel values in the file; vino.cardondigital.com likewise moved
 * to the Worker cardon-vino. Exit 0 when nothing is missing.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const RESOLVERS = [
  "https://dns.google/resolve",
  "https://cloudflare-dns.com/dns-query",
];

/** Lower case, no trailing dot, TXT quote chunks joined. */
export function norm(value) {
  return String(value)
    .replace(/"\s+"/g, "")
    .replace(/^"|"$/g, "")
    .replace(/\.$/, "")
    .toLowerCase();
}

/** "@" is the apex; any other host is a label under the domain. */
export function fqdn(host, domain) {
  return host === "@" ? domain : `${host}.${domain}`;
}

/** The answer string a resolver gives for one record of the file. */
export function expected(record) {
  const v = norm(record.value);
  return record.type === "MX" ? `${record.priority} ${v}` : v;
}

/** Web records that move to the Workers at cutover: apex, www and vino. */
export function isWeb(record) {
  return (record.type === "A" && record.host === "@") ||
    (record.type === "CNAME" && (record.host === "www" || record.host === "vino"));
}

/**
 * Compare records against answers.
 * @param {Array} records records of the file
 * @param {(name: string, type: string) => string[]} answersFor normalized answers
 * @returns {{ ok: string[], missing: string[] }}
 */
export function diff(records, domain, answersFor) {
  const ok = [];
  const missing = [];
  for (const r of records) {
    const name = fqdn(r.host, domain);
    const want = expected(r);
    const got = answersFor(name, r.type);
    (got.includes(want) ? ok : missing).push(`${r.type} ${name} ${want.slice(0, 60)}`);
  }
  return { ok, missing };
}

const TYPE_CODE = { A: 1, CNAME: 5, MX: 15, TXT: 16, AAAA: 28, CAA: 257 };

async function resolve(resolver, name, type) {
  const res = await fetch(`${resolver}?name=${encodeURIComponent(name)}&type=${type}`, {
    headers: { accept: "application/dns-json" },
  });
  const body = await res.json();
  return (body.Answer ?? []).filter((a) => a.type === TYPE_CODE[type]).map((a) => norm(a.data));
}

async function main() {
  const args = process.argv.slice(2);
  const skipWeb = args.includes("--skip-web");
  const file = args.find((a) => !a.startsWith("--")) ??
    fileURLToPath(new URL("../docs/dns/cardondigital.com.json", import.meta.url));
  const data = JSON.parse(readFileSync(file, "utf8"));
  const records = data.records.filter((r) => !(skipWeb && isWeb(r)));
  let failed = 0;
  for (const resolver of RESOLVERS) {
    const cache = new Map();
    for (const r of records) {
      const name = fqdn(r.host, data.domain);
      const key = `${name} ${r.type}`;
      if (!cache.has(key)) cache.set(key, await resolve(resolver, name, r.type));
    }
    const { ok, missing } = diff(records, data.domain, (n, t) => cache.get(`${n} ${t}`) ?? []);
    console.log(`${resolver}: ${ok.length} match, ${missing.length} missing`);
    for (const m of missing) console.log(`  MISSING ${m}`);
    failed += missing.length;
  }
  process.exit(failed ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
