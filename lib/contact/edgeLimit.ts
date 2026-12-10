/**
 * The contact form's rate limit on Cloudflare (bead hq-lpqvp.6).
 *
 * lib/contact/rateLimit.ts counts in module memory. On Vercel one client
 * mostly lands on one warm instance, so it holds (5 posts, then 429). On
 * Cloudflare the same client is spread over many isolates and the count
 * barely builds: measured 2026-12-10, 23 of 30 rapid posts went through. The
 * Workers Rate Limiting binding was tried first and never refused on this
 * account (15 of 15 allowed), so the count lives in a Durable Object, one per
 * client address (cloudflare/contact-limiter.mjs), with the memory limiter's
 * own numbers. The memory limiter still runs after it.
 *
 * Off Cloudflare this answers allowed without touching anything. If the
 * binding is missing or throws, it also answers allowed and logs: the memory
 * limiter is still there, and a failing limiter must not drop a real lead.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { platform, type Platform } from "@/lib/platform";
import { RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS, type RateLimitVerdict } from "./rateLimit";

/** What the route needs from the Durable Object: one counted hit. */
export type EdgeLimiter = (key: string, max: number, windowMs: number) => Promise<RateLimitVerdict>;

type Namespace = {
  idFromName(name: string): unknown;
  get(id: unknown): { hit(max: number, windowMs: number): Promise<RateLimitVerdict> };
};

function durableObject(): EdgeLimiter | undefined {
  const env = getCloudflareContext().env as unknown as Record<string, unknown>;
  const ns = env.CONTACT_LIMITER as Namespace | undefined;
  if (!ns) return undefined;
  return (key, max, windowMs) => ns.get(ns.idFromName(key)).hit(max, windowMs);
}

const ALLOWED: RateLimitVerdict = { allowed: true, retryAfter: 0 };

export async function edgeHit(
  key: string,
  on: Platform = platform(),
  limiter: () => EdgeLimiter | undefined = durableObject,
): Promise<RateLimitVerdict> {
  if (on !== "cloudflare") return ALLOWED;
  try {
    const hit = limiter();
    if (!hit) {
      console.error("[contact] CONTACT_LIMITER binding missing; memory limiter only");
      return ALLOWED;
    }
    return await hit(key, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS);
  } catch (err) {
    console.error("[contact] edge rate limit failed; memory limiter only", String(err));
    return ALLOWED;
  }
}
