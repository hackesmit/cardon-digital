/**
 * The preview directions of bead hq-iz6ap.1: two looks for the demos, shown
 * side by side from one build so Daniel can pick. ?look=a is Tight (dense and
 * quiet, depth from hairlines), ?look=b is Alive (layered depth, a brand wash
 * and a live pulse). Anything else is today's page, unchanged.
 */
export const looks = ["a", "b"] as const;
export type Look = (typeof looks)[number];

export function lookOf(
  query: Record<string, string | string[] | undefined> | undefined,
): Look | undefined {
  const raw = query?.look;
  const v = Array.isArray(raw) ? raw[0] : raw;
  return (looks as readonly string[]).includes(v ?? "") ? (v as Look) : undefined;
}
