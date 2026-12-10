import { test } from "node:test";
import assert from "node:assert/strict";
import { allowed, normalize, sameSiteLinks, seoFacts } from "./cf-parity.mjs";

test("normalize blanks the CSP nonce and nothing else", () => {
  const a = normalize("content-security-policy", "script-src 'self' 'nonce-abc123=='; img-src 'self'");
  const b = normalize("content-security-policy", "script-src 'self' 'nonce-zzz'; img-src 'self'");
  assert.equal(a, b);
  assert.notEqual(a, normalize("content-security-policy", "script-src 'self' 'nonce-zzz'; img-src *"));
});

test("allowed accepts only noindex on a non-canonical candidate host", () => {
  assert.equal(allowed("x-robots-tag", null, "noindex, nofollow", "cardon-digital.x.workers.dev"), true);
  assert.equal(allowed("x-robots-tag", null, "noindex, nofollow", "cardondigital.com"), false);
  assert.equal(allowed("x-robots-tag", "noindex", null, "a.workers.dev"), false);
  assert.equal(allowed("strict-transport-security", "a", "b", "a.workers.dev"), false);
});

test("seoFacts reads canonical, robots and title", () => {
  const f = seoFacts(
    '<title>Hi</title><meta name="robots" content="index"/><link rel="canonical" href="https://x.example/es"/>',
  );
  assert.deepEqual([f.canonical, f.robots, f.title], ["https://x.example/es", "index", "Hi"]);
});

test("normalize blanks the nonce on Link preloads", () => {
  assert.equal(
    normalize("link", '</a.woff2>; rel=preload; nonce="abc=="'),
    normalize("link", '</a.woff2>; rel=preload; nonce="xyz"'),
  );
});

test("seoFacts compares rendered JSON-LD tags, not payload mentions", () => {
  const tag = '<script type="application/ld+json" nonce="a">{"@type":"Service"}</script>';
  const a = seoFacts(tag + '"type\\":\\"application/ld+json');
  const b = seoFacts(tag.replace('nonce="a"', 'nonce="b"'));
  assert.equal(a.jsonLd, b.jsonLd);
  assert.notEqual(a.jsonLd, seoFacts(tag.replace("Service", "FAQPage")).jsonLd);
});

test("allowed accepts a Content-Type difference on a redirect only", () => {
  assert.equal(allowed("content-type", "text/plain", null, "cardondigital.com", 307), true);
  assert.equal(allowed("content-type", "text/html", "text/plain", "cardondigital.com", 200), false);
});

test("sameSiteLinks keeps same-host page paths only", () => {
  const html = '<a href="/es/precios">a</a><a class="x" href="https://v.example/en">b</a>' +
    '<a href="https://other.example/x">c</a><a href="/og.png">d</a><a href="#top">e</a>';
  assert.deepEqual(sameSiteLinks(html, "https://v.example"), ["/es/precios", "/en"]);
});

test("normalizeCache makes Vercel and Cloudflare spacing equal", async () => {
  const { normalizeCache } = await import("./cf-parity.mjs");
  assert.equal(normalizeCache("public,max-age=31536000,immutable"), normalizeCache("public, max-age=31536000, immutable"));
  assert.notEqual(normalizeCache("public, max-age=0, must-revalidate"), normalizeCache("public,max-age=31536000,immutable"));
  assert.equal(normalizeCache(null), null);
});

test("firstStaticScript takes the first hashed script path", async () => {
  const { firstStaticScript } = await import("./cf-parity.mjs");
  assert.equal(firstStaticScript('<script src="/_next/static/chunks/a-1.js"></script><script src="/_next/static/b.js">'), "/_next/static/chunks/a-1.js");
  assert.equal(firstStaticScript("<p>none</p>"), null);
});

test("allowed treats the two JavaScript content types alike, nothing else", () => {
  assert.equal(allowed("content-type", "application/javascript; charset=utf-8", "text/javascript", "cardondigital.com"), true);
  assert.equal(allowed("content-type", "application/javascript", "text/html", "cardondigital.com"), false);
  assert.equal(allowed("content-type", "text/html", "text/plain", "cardondigital.com"), false);
});
