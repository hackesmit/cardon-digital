# Cloudflare Workers hosting

Bead hq-lpqvp.6, epic hq-lpqvp: the commercial sites leave Vercel Hobby, whose
terms are personal and non-commercial. Cloudflare's free plan allows
commercial use.

## What runs where

| Site | Worker | Build | Test address |
| --- | --- | --- | --- |
| cardondigital.com, www | cardon-digital | `scripts/cf-deploy.sh --brand cardon` | https://cardon-digital.danielfhack.workers.dev |
| vino.cardondigital.com | cardon-vino | `scripts/cf-deploy.sh --brand vino` | https://cardon-vino.danielfhack.workers.dev |
| demo.cardondigital.com | (enkanto-system repo, bead hq-lpqvp.10) | | |

Both test addresses answer `X-Robots-Tag: noindex, nofollow` on every
response (next.config.mjs host rule), so they never compete with the domain.

## Why Workers and OpenNext, not Pages

- The site is not static: middleware sets a CSP with a fresh nonce per
  request, picks the locale and gates brand routes, and `/api/contact` is a
  Node route. It needs a server runtime.
- `@cloudflare/next-on-pages` (the Pages path) is deprecated by Cloudflare in
  favour of OpenNext, and it needs every dynamic route on the edge runtime;
  the contact route keeps its rate-limit window in Node module memory.
- `@opennextjs/cloudflare` runs the full Next server, middleware included, in a
  Worker with static assets. Worker size 2.08 MiB gzip against the 3 MiB
  free-plan limit (wrangler deploy --dry-run, 2026-12-10).
- Incremental cache: the static-assets cache (read-only). No R2 bucket, since
  R2 asks for a card on the account. The site has no ISR or revalidation; a
  route that adds one needs a writable cache first.
- Free plan: 100,000 Worker requests a day, static asset requests free and
  unlimited. The prerendered pages still pass through the Worker
  (middleware), so a page view is one request.

## What changed in the code for Cloudflare

`lib/platform.ts` says which host serves the build: `DEPLOY_TARGET=cloudflare`
(set by cf-deploy.sh, inlined by next.config.mjs, and a Worker var) or
Vercel's `VERCEL=1`.

- Rate-limit key (lib/contact/rateLimit.ts): on Cloudflare `cf-connecting-ip`,
  which Cloudflare overwrites on every request. `x-vercel-forwarded-for` is a
  caller's own header there and is not read. Off Cloudflare, the reverse.
- Rate-limit count (lib/contact/edgeLimit.ts, cloudflare/contact-limiter.mjs):
  the memory window alone does not hold on Workers, where one client is spread
  over many isolates (23 of 30 rapid posts went through, 2026-12-10). A
  SQLite-backed Durable Object per client address (binding CONTACT_LIMITER,
  free plan) counts the same 5 posts per 10 minutes first; the memory window
  runs after it. Checked live: 429 on the 6th post, Retry-After set. The Workers
  Rate Limiting binding was tried first and never refused (15 of 15 allowed).
- Headers on redirects (cloudflare/worker.mjs, lib/security/fill-headers.mjs):
  OpenNext leaves the next.config headers off middleware and redirects()
  responses, which Vercel covers. The Worker entry wraps the OpenNext handler
  and adds any missing header from the build's own `.next/routes-manifest.json`,
  never replacing one already set.
- Headers on static assets (cloudflare/asset-headers.mjs,
  scripts/cf-asset-headers.mjs): Cloudflare answers public/ files and
  /_next/static before the Worker runs, so fillHeaders never sees them.
  cf-deploy.sh writes `.open-next/assets/_headers` from the routes manifest
  after the build: the next.config headers on every asset, noindex on
  workers.dev, and a year immutable on /_next/static, as Vercel sends. A
  manifest rule it cannot translate stops the deploy. cf-parity.mjs probes
  /favicon.ico, /og.png, /icon.svg and one /_next/static script, Cache-Control
  included (hq-lpqvp.12).
- Rewrites over static assets (cloudflare/shadowed-assets.mjs,
  scripts/cf-unshadow.mjs): a beforeFiles rewrite cannot win over a file in
  `.open-next/assets` either, so the wine build served Cardon's /og.png,
  /favicon.ico, /icon.svg and /apple-icon.png. cf-deploy.sh removes every file
  a beforeFiles rewrite in the build's routes manifest replaces, and the Worker
  answers it with the wine art, as on Vercel. A Cardon build has no such
  rewrite and removes nothing. `node scripts/vino-art-check.mjs` compares the
  live root paths with their /brand-art files (hq-lpqvp.17).
- Build guard (cloudflare/build-guard.mjs): DEPLOY_TARGET is inlined at build,
  and a build without it would skip the Durable Object limit and trust the
  forgeable x-vercel-forwarded-for. The Worker entry checks the build's
  .next/required-server-files.json at load and throws, so Cloudflare rejects
  the upload (code 10021, checked 2026-12-10). Build with cf-deploy.sh.
- Locale from country (middleware.ts): `cf-ipcountry` on Cloudflare,
  `x-vercel-ip-country` on Vercel.
- Vercel Web Analytics is not mounted on Cloudflare (its `/_vercel/insights`
  endpoints do not exist there). GA4 with consent is unchanged. A cookie-free
  visit count on Cloudflare is open follow-up work.
- CSP enforcement: `CSP_ENFORCE` is a run-time var in `wrangler.jsonc`. It is
  "1" on both Workers, so the policy blocks; vars are not inherited, so env
  vino carries its own. Before adding a Google Ads id, an embed or any third-party
  script, run `lib/security/proof/csp-proof.mjs` with it: an unlisted host is
  now blocked, not just reported. To go back, remove the var and deploy
  (hq-fnhrj.14, hq-fnhrj.25).
- `*.workers.dev` is noindex like `*.vercel.app`.

## Deploy

```bash
scripts/cf-deploy.sh --brand cardon   # Worker cardon-digital
scripts/cf-deploy.sh --brand vino     # Worker cardon-vino
```

The brand env lives in `~/hq/state/secrets/cardon-cf/<brand>.env` (mode 600,
outside git): the NEXT_PUBLIC_* values and RESEND_API_KEY, CONTACT_FROM,
CONTACT_TO, copied from the Vercel projects by API on 2026-12-10. The mail
secrets are needed at build time (the contact page is prerendered and shows
the form only when delivery is configured) and are sent to the Worker with
`wrangler deploy --secrets-file` over a pipe. Cloudflare credentials come from
`~/hq/ops/config/site.env` (credentials-map: Cloudflare).

Wrangler run from the repo writes `.wrangler/` and the build writes
`.open-next/`; both are gitignored.

## Parity check

```bash
node scripts/cf-parity.mjs https://cardondigital.com https://cardon-digital.danielfhack.workers.dev
```

Every sitemap page, the SEO and AEO files (robots.txt, sitemap.xml, llms.txt,
security.txt, manifest) and redirect probes, compared on status, Location,
security and SEO headers, canonical, hreflang and JSON-LD. The CSP nonce and
the test host's noindex are the only allowed differences.

## Cutover (a separate bead)

Workers custom domains need the zone on Cloudflare, and so does a Pages apex
domain, so cardondigital.com moves its nameservers from Namecheap to a free
Cloudflare zone. Steps and the record list are on bead hq-lpqvp.6.
