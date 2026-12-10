/**
 * The contact form's rate limit on Cloudflare (bead hq-lpqvp.6).
 *
 * lib/contact/rateLimit.ts counts in module memory. On Vercel one client
 * mostly lands on one warm instance, so it holds (5 posts, then 429). On
 * Cloudflare the same client is spread over many isolates and the count
 * barely builds: measured 2026-12-10, 23 of 30 rapid posts went through. The
 * Workers Rate Limiting binding CONTACT_LIMIT (wrangler.jsonc: 5 per 60 s per
 * key, counted per Cloudflare location, free plan) is checked first there; the
 * memory limiter still runs after it, so its 10 minute window applies inside
 * an isolate as before.
 *
 * Off Cloudflare this answers allowed without touching anything. If the
 * binding is missing or throws, it also answers allowed and logs: the memory
 * limiter is still there, and a failing limiter must not drop a real lead.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { platform, type Platform } from "@/lib/platform";

export type RateLimitBinding = { limit(options: { key: string }): Promise<{ success: boolean }> };

/** The binding's window, for Retry-After. */
export const EDGE_LIMIT_PERIOD_S = 60;

function binding(): RateLimitBinding | undefined {
  const env = getCloudflareContext().env as unknown as Record<string, unknown>;
  return env.CONTACT_LIMIT as RateLimitBinding | undefined;
}

export async function edgeAllowed(
  key: string,
  on: Platform = platform(),
  limiter: () => RateLimitBinding | undefined = binding,
): Promise<boolean> {
  if (on !== "cloudflare") return true;
  try {
    const b = limiter();
    if (!b) {
      console.error("[contact] CONTACT_LIMIT binding missing; memory limiter only");
      return true;
    }
    return (await b.limit({ key })).success;
  } catch (err) {
    console.error("[contact] edge rate limit failed; memory limiter only", String(err));
    return true;
  }
}
