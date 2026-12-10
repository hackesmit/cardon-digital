/**
 * The _headers file for the Worker's static assets (hq-lpqvp.12, from the
 * hq-lpqvp.6 review).
 *
 * Workers static assets (public/ and /_next/static) are answered before
 * cloudflare/worker.mjs runs, so fillHeaders never sees them: they went out
 * with no HSTS, nosniff or X-Frame-Options, and /_next/static with
 * max-age=0 where Vercel sends a year, immutable. Cloudflare applies a
 * _headers file in the assets directory to asset responses only.
 *
 * The rules come from the build's own .next/routes-manifest.json, so the
 * values are exactly next.config.mjs's for that brand. Only two rule shapes
 * are translated, and any other rule throws so the build stops rather than
 * shipping assets with a silently missing header:
 *   - source "/:path*" with no condition: "/*"
 *   - source "/:path*" with one host condition that matches workers.dev
 *     names: "https://:worker.:account.workers.dev/*" (vercel.app never
 *     reaches a Worker).
 *
 * @param {Array<{source: string, has?: Array<{type: string, value?: string}> | null, missing?: unknown[] | null, headers: Array<{key: string, value: string}>}>} rules
 * @returns {string} the _headers file text
 */
export const IMMUTABLE = "public, max-age=31536000, immutable";
export const WORKERS_DEV = "https://:worker.:account.workers.dev/*";

export function assetHeaders(rules) {
  const blocks = [];
  for (const rule of rules) {
    const where = `rule ${rule.source} ${JSON.stringify(rule.has ?? null)}`;
    if (rule.source !== "/:path*") throw new Error(`asset-headers: unsupported source in ${where}`);
    if (rule.missing && rule.missing.length) throw new Error(`asset-headers: missing[] unsupported in ${where}`);
    const has = rule.has ?? [];
    let pattern;
    if (has.length === 0) pattern = "/*";
    else if (has.length === 1 && has[0].type === "host" && new RegExp(`^${has[0].value}$`).test("cardon-digital.danielfhack.workers.dev")) {
      pattern = WORKERS_DEV;
    } else throw new Error(`asset-headers: unsupported condition in ${where}`);
    for (const { key, value } of rule.headers) {
      if (/[\r\n]/.test(key + value)) throw new Error(`asset-headers: newline in ${key}`);
    }
    blocks.push([pattern, ...rule.headers.map(({ key, value }) => `  ${key}: ${value}`)].join("\n"));
  }
  // Build output under /_next/static is content-hashed: cache it for a year,
  // as Vercel does.
  blocks.push(["/_next/static/*", `  Cache-Control: ${IMMUTABLE}`].join("\n"));
  return blocks.join("\n") + "\n";
}
