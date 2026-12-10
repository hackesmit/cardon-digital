// ContactLimiter: the contact form's rate limit on Cloudflare (bead
// hq-lpqvp.6, lib/contact/edgeLimit.ts). One Durable Object per client
// address (idFromName), so every isolate and location counts against the same
// window: 5 posts per 10 minutes, the numbers of lib/contact/rateLimit.ts.
// SQLite-backed (free plan). The window lives in storage, so it survives the
// object being evicted; an alarm deletes it after the window ends.
import { DurableObject } from "cloudflare:workers";

export class ContactLimiter extends DurableObject {
  /** @returns {Promise<{allowed: boolean, retryAfter: number}>} */
  async hit(max, windowMs) {
    const now = Date.now();
    let w = await this.ctx.storage.get("w");
    if (!w || w.resetAt <= now) {
      w = { count: 0, resetAt: now + windowMs };
      await this.ctx.storage.setAlarm(w.resetAt);
    }
    w.count += 1;
    await this.ctx.storage.put("w", w);
    if (w.count > max) {
      return { allowed: false, retryAfter: Math.max(1, Math.ceil((w.resetAt - now) / 1000)) };
    }
    return { allowed: true, retryAfter: 0 };
  }

  async alarm() {
    await this.ctx.storage.deleteAll();
  }
}
