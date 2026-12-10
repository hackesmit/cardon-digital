/**
 * Fills in the next.config.mjs headers on a response that lacks them (bead
 * hq-lpqvp.6, docs/CLOUDFLARE.md).
 *
 * On Vercel the headers() rules reach every response, redirects included. On
 * Cloudflare, OpenNext applies them to rendered pages and files but not to a
 * redirect from the middleware (the locale 307s) or from redirects() (the
 * security.txt 308), so those went out without HSTS, nosniff and the rest.
 * The Worker entry (cloudflare/worker.mjs) runs this on every response with
 * the rules the build itself wrote to .next/routes-manifest.json, so the
 * values are exactly next.config's for that brand and env. A header already
 * on the response is never replaced.
 *
 * Only path and host conditions are understood. A rule with any other
 * condition (cookie, query, header) is skipped, never applied blindly.
 *
 * @param {Headers} headers  the response headers, mutable
 * @param {Array<{regex: string, has?: Array<{type: string, value?: string}> | null, missing?: unknown[] | null, headers: Array<{key: string, value: string}>}>} rules
 * @param {URL} url  the request URL
 * @returns {string[]} the header names it added
 */
export function fillHeaders(headers, rules, url) {
  const added = [];
  for (const rule of rules) {
    if (rule.missing && rule.missing.length) continue;
    if (!new RegExp(rule.regex).test(url.pathname)) continue;
    const has = rule.has ?? [];
    if (has.some((c) => c.type !== "host")) continue;
    if (!has.every((c) => new RegExp(`^${c.value}$`).test(url.hostname))) continue;
    for (const { key, value } of rule.headers) {
      if (headers.has(key)) continue;
      headers.set(key, value);
      added.push(key);
    }
  }
  return added;
}
