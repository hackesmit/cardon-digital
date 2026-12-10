// Host redirects Vercel did as domain settings (bead hq-lpqvp.6): www goes to
// the apex with a 308, path and query kept, before Next sees the request.
const TO_APEX = new Map([["www.cardondigital.com", "cardondigital.com"]]);

/** @param {URL} url @returns {Response | null} */
export function hostRedirect(url) {
  const apex = TO_APEX.get(url.hostname);
  if (!apex) return null;
  return new Response(null, {
    status: 308,
    headers: { location: `https://${apex}${url.pathname}${url.search}` },
  });
}
