/**
 * Which host serves this build (bead hq-lpqvp.6, docs/CLOUDFLARE.md).
 *
 * The site moves from Vercel to Cloudflare Workers. A few things depend on the
 * host: which request header the platform itself writes with the client's
 * address and country (a caller can send the OTHER platform's header with any
 * value it likes, so only the serving platform's own header is trusted), and
 * whether Vercel's own endpoints (Web Analytics) exist at all.
 *
 * DEPLOY_TARGET=cloudflare is set by scripts/cf-deploy.sh at build time and
 * inlined by next.config.mjs, and set again as a Worker var. Vercel sets
 * VERCEL=1 on its builds and functions.
 */
export type Platform = "vercel" | "cloudflare" | "other";

type Env = Record<string, string | undefined>;

// Written out literally so Next can inline DEPLOY_TARGET (next.config.mjs env)
// into every bundle, middleware included; a lookup on process.env as a whole
// would not be replaced.
const runtimeEnv = (): Env => ({ DEPLOY_TARGET: process.env.DEPLOY_TARGET, VERCEL: process.env.VERCEL });

export function platform(env: Env = runtimeEnv()): Platform {
  if (env.DEPLOY_TARGET === "cloudflare") return "cloudflare";
  if (env.VERCEL === "1") return "vercel";
  return "other";
}

/** The country header the serving platform writes itself. Cloudflare
    overwrites cf-ipcountry on every request; Vercel x-vercel-ip-country. */
export function countryHeader(p: Platform = platform()): string {
  return p === "cloudflare" ? "cf-ipcountry" : "x-vercel-ip-country";
}
