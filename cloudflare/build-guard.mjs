/**
 * Refuses a Worker built without DEPLOY_TARGET=cloudflare (hq-lpqvp.12, from
 * the hq-lpqvp.6 review).
 *
 * next.config.mjs inlines DEPLOY_TARGET into every bundle at build time. A
 * Cloudflare build made without scripts/cf-deploy.sh (a bare
 * `opennextjs-cloudflare build`) inlines "", so lib/platform.ts says "other":
 * the contact form skips its Durable Object limit and trusts the
 * x-vercel-forwarded-for header, which a caller can forge on Cloudflare. The
 * Worker var DEPLOY_TARGET does not help, the bundles never read it.
 *
 * cloudflare/worker.mjs calls this at module load with the build's
 * .next/required-server-files.json, so such a Worker throws on startup and
 * Cloudflare rejects the upload.
 *
 * @param {{config?: {env?: Record<string, string>}}} serverFiles
 */
export function assertCloudflareBuild(serverFiles) {
  const target = serverFiles?.config?.env?.DEPLOY_TARGET;
  if (target !== "cloudflare") {
    throw new Error(
      `cardon worker: built with DEPLOY_TARGET=${JSON.stringify(target ?? null)}, not "cloudflare"; build with scripts/cf-deploy.sh`,
    );
  }
}
