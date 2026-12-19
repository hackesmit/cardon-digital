/**
 * Tests for scripts/dns-diff.mjs (bead hq-lpqvp.13). Pure functions only, no
 * network:  node --test scripts/dns-diff.test.mjs
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { norm, fqdn, expected, isWeb, diff } from "./dns-diff.mjs";

const FILE = new URL("../docs/dns/cardondigital.com.json", import.meta.url);

test("norm joins TXT chunks, strips quotes and the trailing dot, lowers case", () => {
  assert.equal(norm('"v=DKIM1;k=rsa;p=AB" "CD"'), "v=dkim1;k=rsa;p=abcd");
  assert.equal(norm("SMTP.GOOGLE.COM."), "smtp.google.com");
});

test("fqdn maps @ to the apex", () => {
  assert.equal(fqdn("@", "cardondigital.com"), "cardondigital.com");
  assert.equal(fqdn("_dmarc", "cardondigital.com"), "_dmarc.cardondigital.com");
});

test("an MX answer carries its priority", () => {
  assert.equal(expected({ type: "MX", value: "SMTP.GOOGLE.COM.", priority: 1 }), "1 smtp.google.com");
});

test("the apex A and the www and vino CNAMEs count as web records", () => {
  assert.equal(isWeb({ type: "A", host: "@" }), true);
  assert.equal(isWeb({ type: "CNAME", host: "www" }), true);
  assert.equal(isWeb({ type: "A", host: "demo" }), false);
  assert.equal(isWeb({ type: "CNAME", host: "vino" }), true);
  assert.equal(isWeb({ type: "CNAME", host: "rsend" }), false);
});

test("diff reports a record the answers lack, and passes a full match", () => {
  const recs = [
    { type: "MX", host: "@", value: "SMTP.GOOGLE.COM.", priority: 1 },
    { type: "TXT", host: "_dmarc", value: "v=DMARC1; p=quarantine" },
  ];
  const all = { "cardondigital.com MX": ["1 smtp.google.com"], "_dmarc.cardondigital.com TXT": ["v=dmarc1; p=quarantine"] };
  assert.deepEqual(diff(recs, "cardondigital.com", (n, t) => all[`${n} ${t}`] ?? []).missing, []);
  const none = diff(recs, "cardondigital.com", () => []);
  assert.equal(none.missing.length, 2);
});

test("the captured record file keeps mail and verification records", () => {
  const data = JSON.parse(readFileSync(FILE, "utf8"));
  const has = (type, host) => data.records.some((r) => r.type === type && r.host === host);
  assert.ok(has("MX", "@"));
  assert.ok(has("TXT", "_dmarc"));
  assert.ok(has("TXT", "google._domainkey"));
  assert.ok(has("TXT", "resend._domainkey"));
  assert.ok(data.records.some((r) => r.type === "TXT" && r.value.startsWith("google-site-verification=")));
  assert.deepEqual(data.nameservers_before, ["dns1.registrar-servers.com", "dns2.registrar-servers.com"]);
});

test("the expected list drops the old Vercel demo record (demo now answers from Cloudflare)", () => {
  const data = JSON.parse(readFileSync(FILE, "utf8"));
  assert.equal(data.records.some((r) => r.host === "demo"), false);
});
