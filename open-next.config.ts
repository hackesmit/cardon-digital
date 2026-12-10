// OpenNext adapter config for Cloudflare Workers (bead hq-lpqvp.6, docs/CLOUDFLARE.md).
// The incremental cache reads the prerendered pages from the Worker's own
// static assets: read-only, no R2 bucket (R2 needs a card on the account) and
// no revalidation, which this site does not use. A route that needs ISR would
// need a writable cache first.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
