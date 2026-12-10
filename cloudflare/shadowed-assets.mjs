// shadowed-assets.mjs: the static assets a beforeFiles rewrite must win over
// (bead hq-lpqvp.17, docs/CLOUDFLARE.md).
//
// Next checks beforeFiles rewrites ahead of public/, but Cloudflare answers a
// path that exists in .open-next/assets before the Worker runs, so the rewrite
// never happens there. The wine build rewrites Cardon's root art (/og.png,
// /favicon.ico, /icon.svg, /apple-icon.png, VINO_ART_REWRITES in
// next.config.mjs) to its own; with Cardon's files still in the assets it
// served Cardon's card. Removing each rewritten file from the assets sends the
// request to the Worker, where the rewrite runs as it does on Vercel.

/** A source that names exactly one path: no params, groups or wildcards. */
const LITERAL = /^\/[A-Za-z0-9._~\/-]*$/;

/**
 * The asset paths (relative to the assets directory) to remove so each
 * beforeFiles rewrite reaches the Worker. `exists(rel)` says whether the
 * build wrote that asset. Throws on a rule whose shadowing it cannot judge.
 */
export function shadowedAssets(beforeFiles, exists) {
  const out = [];
  for (const r of beforeFiles) {
    if (!LITERAL.test(r.source ?? "") || r.source.includes("..")) {
      throw new Error(`shadowed-assets: unsupported source ${JSON.stringify(r.source)}`);
    }
    // A conditional rewrite still needs the file for requests it skips.
    if ((r.has && r.has.length) || (r.missing && r.missing.length)) {
      throw new Error(`shadowed-assets: has/missing on ${r.source} is unsupported`);
    }
    const rel = r.source.slice(1);
    if (rel && exists(rel)) out.push(rel);
  }
  return out;
}
