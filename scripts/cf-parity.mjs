#!/usr/bin/env node
// cf-parity.mjs: compare the live site with its Cloudflare Worker before the
// DNS moves (bead hq-lpqvp.6, docs/CLOUDFLARE.md).
//
//   node scripts/cf-parity.mjs <live origin> <candidate origin> [--json] [--crawl]
//
// --crawl also takes every same-site link on the live /es and /en pages, for
// a site whose sitemap is empty (the wine brand while it is noindex).
//
// Fetches every page in the live sitemap.xml plus the SEO and AEO files and a
// few redirect probes from both origins, with redirects NOT followed, and
// compares status, Location path, the security and SEO headers and, for the
// text files, the body. The candidate host is not the canonical one, so the
// differences it must have are allowed and listed, never hidden:
//   - X-Robots-Tag noindex on a workers.dev or vercel.app candidate,
//   - the CSP nonce, which is fresh on every response,
//   - Content-Type on a redirect (Vercel says text/plain, Cloudflare nothing),
//   - application/javascript vs text/javascript on a script.
// Exit 0 when every other field matches, 1 on a difference, 2 on usage.

export const HEADERS = [
  "content-type",
  "strict-transport-security",
  "x-content-type-options",
  "referrer-policy",
  "permissions-policy",
  "x-frame-options",
  "content-security-policy",
  "content-security-policy-report-only",
  "x-robots-tag",
  "link",
];

export const FILES = [
  "/robots.txt",
  "/sitemap.xml",
  "/llms.txt",
  "/.well-known/security.txt",
  "/manifest.webmanifest",
];

export const PROBES = ["/", "/security.txt", "/precios", "/en", "/no-such-page-parity"];

// Static assets, which Cloudflare answers before the Worker runs, so their
// headers come from the build's _headers file (hq-lpqvp.12). Compared with
// Cache-Control too. "/_next/static/" stands for the first script each origin
// links from its own /es page: the hashed names differ between builds.
export const ASSETS = ["/favicon.ico", "/og.png", "/icon.svg", "/_next/static/"];

/** Cache-Control with the spacing Vercel and Cloudflare write differently made equal. */
export function normalizeCache(value) {
  return value == null ? null : value.split(",").map((p) => p.trim().toLowerCase()).filter(Boolean).join(", ");
}

/** The first /_next/static script an HTML page links. */
export function firstStaticScript(html) {
  return (html.match(/\/_next\/static\/[^"']+\.js/) ?? [])[0] ?? null;
}

/** Header value with the parts that may differ per response made equal. */
export function normalize(name, value) {
  if (value == null) return null;
  // The nonce is fresh on every response, in the CSP and on the Link preloads.
  return value
    .replace(/'nonce-[^']+'/g, "'nonce-X'")
    .replace(/nonce="[^"]*"/g, 'nonce="X"')
    .trim();
}

/** Whether a header difference is one the candidate host must have. */
export function allowed(name, live, cand, candHost, status = 200) {
  // Vercel labels its redirect body text/plain; a redirect body is never read.
  if (name === "content-type" && status >= 300 && status < 400) return true;
  // A script is application/javascript on Vercel, text/javascript (the RFC
  // 9239 name) on Cloudflare; browsers treat both alike.
  const js = (v) => /^(?:application|text)\/javascript\b/.test(v ?? "");
  if (name === "content-type" && js(live) && js(cand)) return true;
  if (name !== "x-robots-tag") return false;
  const nonCanonical = /(?:^|\.)(?:workers\.dev|vercel\.app)$/.test(candHost);
  return nonCanonical && /noindex/.test(cand ?? "") && !/noindex/.test(live ?? "");
}

/** The canonical HTML facts a crawler reads, from a page body. */
export function seoFacts(html) {
  const pick = (re) => (html.match(re) ?? [])[1] ?? null;
  return {
    canonical: pick(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/),
    robots: pick(/<meta[^>]+name="robots"[^>]+content="([^"]+)"/),
    title: pick(/<title>([^<]*)<\/title>/),
    hreflang: (html.match(/hrefLang="[^"]+"[^>]+href="[^"]+"/g) ?? []).sort().join(" "),
    // The rendered tags only, by content: the RSC payload repeats the text in
    // chunks whose boundaries depend on streaming, so a bare count is noise.
    jsonLd: (html.match(/<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g) ?? [])
      .map((t) => t.replace(/ nonce="[^"]*"/, ""))
      .join("\n"),
  };
}

const clip = (v) => (v == null ? "null" : JSON.stringify(v.length > 160 ? v.slice(0, 160) + "..." : v));

/** Same-origin page paths linked from an HTML page, no query or fragment. */
export function sameSiteLinks(html, origin) {
  const host = new URL(origin).host;
  const out = new Set();
  for (const [, href] of html.matchAll(/<a[^>]+href="([^"#?]+)/g)) {
    const url = new URL(href, origin);
    if (url.host === host && !/\.[a-z0-9]+$/i.test(url.pathname)) out.add(url.pathname);
  }
  return [...out];
}

async function get(origin, path) {
  const res = await fetch(origin + path, { redirect: "manual", headers: { "user-agent": "cardon-parity/1" } });
  const headers = {};
  for (const h of HEADERS) headers[h] = normalize(h, res.headers.get(h));
  headers["cache-control"] = normalizeCache(res.headers.get("cache-control"));
  const loc = res.headers.get("location");
  const body = await res.text();
  return {
    status: res.status,
    location: loc ? new URL(loc, origin).pathname + new URL(loc, origin).search : null,
    locationHost: loc ? new URL(loc, origin).host : null,
    headers,
    body,
  };
}

async function main() {
  const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const json = process.argv.includes("--json");
  if (args.length !== 2) {
    console.error("usage: cf-parity.mjs <live origin> <candidate origin> [--json]");
    process.exit(2);
  }
  const [live, cand] = args.map((o) => o.replace(/\/$/, ""));
  const liveHost = new URL(live).host;
  const candHost = new URL(cand).host;

  const sitemap = await (await fetch(live + "/sitemap.xml")).text();
  const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const linked = [];
  if (process.argv.includes("--crawl")) {
    for (const home of ["/es", "/en"]) {
      const html = await (await fetch(live + home)).text();
      linked.push(...sameSiteLinks(html, live));
    }
  }
  const paths = [...new Set([...pages, ...linked, ...FILES, ...PROBES])];

  const scripts = {};
  for (const o of [live, cand]) scripts[o] = firstStaticScript(await (await fetch(o + "/es")).text());

  const rows = [];
  let bad = 0;
  for (const path of [...paths, ...ASSETS]) {
    const asset = ASSETS.includes(path) && !paths.includes(path);
    const hashed = path === "/_next/static/";
    if (hashed && (!scripts[live] || !scripts[cand])) {
      bad++;
      rows.push({ path, status: 0, ok: false, diffs: ["no /_next/static script linked from /es"], notes: [] });
      continue;
    }
    const [a, b] = await Promise.all([
      get(live, hashed ? scripts[live] : path),
      get(cand, hashed ? scripts[cand] : path),
    ]);
    const diffs = [];
    const notes = [];
    if (asset && a.headers["cache-control"] !== b.headers["cache-control"]) {
      diffs.push(`cache-control: ${clip(a.headers["cache-control"])} vs ${clip(b.headers["cache-control"])}`);
    }
    if (a.status !== b.status) diffs.push(`status ${a.status} vs ${b.status}`);
    if (a.location !== b.location) diffs.push(`location ${a.location} vs ${b.location}`);
    // A redirect to the live host itself is the same target from either host.
    if (a.locationHost && b.locationHost && a.locationHost !== b.locationHost) {
      const sameSite = a.locationHost === liveHost && b.locationHost === candHost;
      if (!sameSite) diffs.push(`location host ${a.locationHost} vs ${b.locationHost}`);
    }
    for (const h of HEADERS) {
      if (a.headers[h] === b.headers[h]) continue;
      if (a.status === b.status && allowed(h, a.headers[h], b.headers[h], candHost, a.status)) notes.push(`${h}: ${b.headers[h]} (allowed)`);
      else diffs.push(`${h}: ${clip(a.headers[h])} vs ${clip(b.headers[h])}`);
    }
    if (FILES.includes(path) && a.body !== b.body) diffs.push("body differs");
    if (a.status === 200 && (a.headers["content-type"] ?? "").includes("text/html")) {
      const fa = seoFacts(a.body);
      const fb = seoFacts(b.body);
      for (const k of Object.keys(fa)) {
        if (fa[k] !== fb[k]) diffs.push(`${k}: ${JSON.stringify(fa[k])} vs ${JSON.stringify(fb[k])}`);
      }
    }
    if (diffs.length) bad++;
    rows.push({ path, status: b.status, ok: diffs.length === 0, diffs, notes });
  }

  if (json) console.log(JSON.stringify({ live, cand, rows }, null, 2));
  else {
    for (const r of rows) {
      console.log(`${r.ok ? "SAME" : "DIFF"} ${r.status} ${r.path}`);
      for (const d of r.diffs) console.log(`  - ${d}`);
      for (const n of r.notes) console.log(`  ~ ${n}`);
    }
  }
  console.log(`PARITY ${rows.length - bad}/${rows.length} same (${live} vs ${cand})`);
  process.exit(bad ? 1 : 0);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
