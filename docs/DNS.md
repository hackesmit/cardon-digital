# DNS for cardondigital.com

Since 2026-12-10 (bead hq-lpqvp.13) the zone lives on Cloudflare, account
Danielfhack@gmail.com's Account, zone id `a495b65e5564751d402c3e7f5d884420`,
nameservers `chip.ns.cloudflare.com` and `thea.ns.cloudflare.com`. Namecheap
stays the registrar (login: ops/reference/credentials-map.md in HQ).

## Deploys

A merge to main deploys both Workers (`cardon-digital`, `cardon-vino`) from
`finish.sh` through `ops/scripts/cloudflare-deploy.sh` (HQ config
`ops/config/cloudflare-deploy.json`, bead hq-lpqvp.15). It runs
`scripts/cf-deploy.sh --brand cardon` then `--brand vino`, then probes
`https://cardondigital.com/es` and `https://vino.cardondigital.com/es` for 200 (the bare vino host answers 307 to /es).
Cardon is not in `vercel-deploy.json`, so a merge no longer touches Vercel. By
hand: `~/hq/ops/scripts/cloudflare-deploy.sh --rig cardon-digital`.

## Who serves what

| Name | Served by | Record |
|---|---|---|
| cardondigital.com | Worker `cardon-digital` (custom domain) | managed by the Worker custom domain |
| www.cardondigital.com | Worker `cardon-digital` (custom domain; the Worker 308s to the apex) | managed by the Worker custom domain |
| vino.cardondigital.com | Worker `cardon-vino` (custom domain) | managed by the Worker custom domain |
| demo.cardondigital.com | Vercel project cardon-demo until hq-lpqvp.10 | A 76.76.21.21, DNS only |
| rsend.cardondigital.com | as before the move | CNAME send.forge.rmta.net, DNS only |
| mail (Google Workspace, Resend, SES) | unchanged | MX, SPF, DMARC, DKIM (google, resend), send. MX and SPF |

`docs/dns/cardondigital.com.json` is the record list read from Namecheap
Advanced DNS before the move (13 records; every TTL was Automatic, imported as
1800 s, every record DNS only).

## Check

```bash
node scripts/dns-diff.mjs --skip-web   # mail and other records still match, via Google and Cloudflare DoH
```

hqbox cannot reach port 53 outside its local resolver, so the script uses
DNS-over-HTTPS. `--skip-web` leaves out the apex, www and vino; without it the script expects
the old Vercel values, which only holds before the cutover or after a rollback.

## Zone settings (set before any traffic)

Email Address Obfuscation off (it injects a script the CSP blocks), Rocket
Loader off, Automatic HTTPS Rewrites off, SSL Full (strict), Always Use HTTPS
on, minimum TLS 1.2, Bot Fight Mode off, managed robots.txt off (robots.txt
stays the site's own).

## Rollback

Fast, web only: detach the Worker custom domains and add back DNS-only records
`A @ 76.76.21.21`, `CNAME www cname.vercel-dns.com`, `CNAME vino
cname.vercel-dns.com`, then add the domains back to the Vercel projects
cardon-digital and cardon-vino (they were removed after the cutover).

Full: at Namecheap, Domain tab, Nameservers, choose Namecheap BasicDNS
(dns1/dns2.registrar-servers.com). The Namecheap zone still holds the old
records; the Vercel domains must be added back for the web names to serve.
