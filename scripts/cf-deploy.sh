#!/usr/bin/env bash
# cf-deploy.sh: build one brand of this site with the OpenNext Cloudflare
# adapter and deploy it as a Cloudflare Worker (bead hq-lpqvp.6,
# docs/CLOUDFLARE.md).
#
#   scripts/cf-deploy.sh --brand cardon|vino [--dry-run] [--skip-build]
#
# cardon deploys the Worker cardon-digital, vino the Worker cardon-vino
# (wrangler.jsonc env vino). Each answers at https://WORKER.SUBDOMAIN.workers.dev
# until its custom domain is attached.
#
# Build env: the brand's file CF_BRAND_ENV_DIR/BRAND.env (default
# ~/hq/state/secrets/cardon-cf, mode 600, outside git) holds the NEXT_PUBLIC_*
# values and the mail secrets RESEND_API_KEY, CONTACT_FROM and CONTACT_TO, in
# shell syntax. The secrets are needed at BUILD time too: the contact page is
# prerendered and renders the form only when delivery is configured
# (lib/contact/doors.ts). They reach the Worker with wrangler deploy
# --secrets-file over a pipe, never a file on disk or a command line.
# Cloudflare credentials: CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID from
# the environment, else from ~/hq/ops/config/site.env (CF_SITE_ENV overrides).
#
# A finished build is stamped with its brand and commit (.open-next/cf-stamp).
# --skip-build deploys only a build whose stamp is this brand at HEAD, so one
# brand's build cannot reach the other's domain.
#
# Exit 0 deployed, 1 build or deploy failed, 2 usage or input error,
# 4 credentials or brand env missing.
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")/.."
HQ="${HQ_ROOT:-$HOME/hq}"
ENV_DIR="${CF_BRAND_ENV_DIR:-$HQ/state/secrets/cardon-cf}"
SITE_ENV="${CF_SITE_ENV:-$HQ/ops/config/site.env}"

brand=""; dry=0; build=1
while [ $# -gt 0 ]; do
  case "$1" in
    --brand) brand="${2:-}"; shift;;
    --dry-run) dry=1;;
    --skip-build) build=0;;
    -h|--help) sed -n '2,/^set -euo/p' "$0" | grep '^#' | sed 's/^# \{0,1\}//'; exit 0;;
    *) echo "cf-deploy: unknown argument $1" >&2; exit 2;;
  esac
  shift
done
die(){ echo "cf-deploy: $2" >&2; exit "$1"; }

case "$brand" in
  cardon) worker=cardon-digital; wenv="";;
  vino) worker=cardon-vino; wenv=vino;;
  *) die 2 "--brand must be cardon or vino";;
esac

envfile="$ENV_DIR/$brand.env"
[ -r "$envfile" ] || die 4 "no brand env at $envfile"

# Start from a clean slate so a variable left in the caller's shell (say
# NEXT_PUBLIC_SITE=vino from an earlier run) cannot build the wrong brand.
unset NEXT_PUBLIC_SITE NEXT_PUBLIC_SITE_URL NEXT_PUBLIC_VINO_URL NEXT_PUBLIC_GA4_ID \
  NEXT_PUBLIC_BOOKING_URL NEXT_PUBLIC_WHATSAPP NEXT_PUBLIC_MEASUREMENT \
  RESEND_API_KEY CONTACT_FROM CONTACT_TO COMING_SOON SHOWCASE VERCEL VERCEL_ENV
set -a
# shellcheck disable=SC1090
. "$envfile"
set +a
export DEPLOY_TARGET=cloudflare

want_site=""; [ "$brand" = vino ] && want_site=vino
[ "${NEXT_PUBLIC_SITE:-}" = "$want_site" ] \
  || die 2 "$envfile sets NEXT_PUBLIC_SITE='${NEXT_PUBLIC_SITE:-}', brand $brand needs '$want_site'"
for k in RESEND_API_KEY CONTACT_FROM CONTACT_TO; do
  [ -n "${!k:-}" ] || die 4 "$k missing from $envfile (the contact form would not render)"
done

if [ -z "${CLOUDFLARE_API_TOKEN:-}" ] || [ -z "${CLOUDFLARE_ACCOUNT_ID:-}" ]; then
  [ -r "$SITE_ENV" ] || die 4 "no Cloudflare credentials (env or $SITE_ENV)"
  CLOUDFLARE_API_TOKEN="$(grep -m1 '^CLOUDFLARE_API_TOKEN=' "$SITE_ENV" | cut -d= -f2- | tr -d "\"'")"
  CLOUDFLARE_ACCOUNT_ID="$(grep -m1 '^CLOUDFLARE_ACCOUNT_ID=' "$SITE_ENV" | cut -d= -f2- | tr -d "\"'")"
  export CLOUDFLARE_API_TOKEN CLOUDFLARE_ACCOUNT_ID
fi
[ -n "$CLOUDFLARE_API_TOKEN" ] && [ -n "$CLOUDFLARE_ACCOUNT_ID" ] || die 4 "Cloudflare credentials incomplete"

# Read once, so the stamp and the deploy message name the commit the build
# started from even if HEAD moves while it runs.
sha="$(git rev-parse HEAD)"
short="$(git rev-parse --short HEAD)"
stamp=.open-next/cf-stamp
if [ "$build" = 0 ]; then
  [ -r "$stamp" ] || die 2 "--skip-build: no stamp at $stamp, so the build's brand and commit are unknown; run without --skip-build"
  read -r built_brand built_sha < "$stamp" || true
  [ "${built_brand:-} ${built_sha:-}" = "$brand $sha" ] \
    || die 2 "--skip-build: the build is ${built_brand:-?} at ${built_sha:-?}, asked for $brand at $sha; run without --skip-build"
fi

echo "cf-deploy: brand $brand, Worker $worker, env '${wenv:-default}', sha $short"
[ "$dry" = 1 ] && { echo "cf-deploy: dry run, nothing built or sent"; exit 0; }

if [ "$build" = 1 ]; then
  rm -rf .next .open-next
  npx opennextjs-cloudflare build || die 1 "build failed"
  echo "$brand $sha" > "$stamp" || die 1 "could not stamp the build"
fi
# Static assets skip the Worker, so their headers come from a _headers file
# (cloudflare/asset-headers.mjs). Written on --skip-build too.
node scripts/cf-asset-headers.mjs || die 1 "could not write the asset _headers"
# A beforeFiles rewrite cannot win over a static asset there either, so the
# files it replaces leave the assets and the Worker answers them (the wine
# root art, cloudflare/shadowed-assets.mjs, hq-lpqvp.17).
node scripts/cf-unshadow.mjs || die 1 "could not remove the rewritten assets"

secrets_json() {
  jq -n --arg k "$RESEND_API_KEY" --arg f "$CONTACT_FROM" --arg t "$CONTACT_TO" \
    '{RESEND_API_KEY: $k, CONTACT_FROM: $f, CONTACT_TO: $t}'
}
# The secrets live only in the environment of the wrangler process from here.
npx wrangler deploy --env "$wenv" --secrets-file <(secrets_json) \
  --message "git-$short" || die 1 "deploy failed"
echo "DEPLOYED $worker"
