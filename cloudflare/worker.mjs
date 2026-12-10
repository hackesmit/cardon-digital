// Worker entry for the Cloudflare deploy (bead hq-lpqvp.6, docs/CLOUDFLARE.md).
// It runs the OpenNext handler, then fills in any next.config.mjs header a
// response lacks (lib/security/fill-headers.mjs), from the rules this build
// wrote to its routes manifest. Both imports exist only after
// `opennextjs-cloudflare build`.
// @ts-nocheck
import handler from "../.open-next/worker.js";
import manifest from "../.next/routes-manifest.json";
import serverFiles from "../.next/required-server-files.json";
import { fillHeaders } from "../lib/security/fill-headers.mjs";
import { hostRedirect } from "./hosts.mjs";
import { assertCloudflareBuild } from "./build-guard.mjs";

// A build without DEPLOY_TARGET=cloudflare would trust a forgeable client
// address header; throwing here makes Cloudflare reject the upload.
assertCloudflareBuild(serverFiles);

// The contact form's rate-limit object (lib/contact/edgeLimit.ts).
export { ContactLimiter } from "./contact-limiter.mjs";

const RULES = manifest.headers ?? [];

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const res = hostRedirect(url) ?? (await handler.fetch(request, env, ctx));
    if (res.status === 101) return res;
    const out = new Response(res.body, res);
    fillHeaders(out.headers, RULES, url);
    return out;
  },
};
