import { describe, expect, it } from "vitest";
import { privacy } from "./privacy";
import { branded } from "./variant";
import { privacyVino } from "./privacy-vino";
import { termsVino } from "./terms-vino";

const flat = (v: unknown): string => JSON.stringify(v);

describe("wine brand legal pages (hq-3f6ut.4)", () => {
  const all = { privacy: branded(privacyVino), terms: branded(termsVino) };

  it.each(["en", "es"] as const)("%s: no placeholder or brand token is left", (l) => {
    for (const d of [all.privacy[l], all.terms[l]]) {
      expect(flat(d)).not.toContain("{{");
      expect(flat(d)).not.toContain("{brand}");
    }
  });

  it("never names INAI; the Spanish aviso names the SABG and the ARCO rights", () => {
    expect(flat(all)).not.toMatch(/INAI/);
    expect(all.privacy.es.rightsBody).toContain("SABG");
    expect(all.privacy.es.rightsBody).toContain("ARCO");
    expect(all.privacy.en.rightsBody).toContain("ARCO");
  });

  // LFPDPPP art. 15 I: identity and domicilio of the responsable, from
  // daniel-facts r-35d411e1. A notice that loses either one fails here.
  it.each(["en", "es"] as const)("%s: names the responsable and the domicilio", (l) => {
    const intro = all.privacy[l].intro;
    expect(intro).toContain("Daniel Hack");
    expect(intro).toContain("persona física con actividad empresarial");
    expect(intro).toContain("Final de Calle Plata S/N, Ensenada, Baja California, 22766");
  });

  // One set of ARCO instructions (hq-kp099): the inherited procedure states the
  // requirements and the terms, and rightsBody only names that section.
  it.each(["en", "es"] as const)("%s: rightsBody defers to the inherited ARCO procedure", (l) => {
    const d = all.privacy[l];
    expect(d.procedure).toBe(privacy[l].procedure);
    expect(d.procedure.trim()).not.toBe("");
    expect(d.timing).toBe(privacy[l].timing);
    expect(d.rightsBody).toContain(d.procedureH);
    expect(d.rightsBody).not.toMatch(
      l === "es" ? /escriba|su nombre|plazo legal|días hábiles/i : /\bemail\b|your name|legal timeframe|business days/i,
    );
  });

  // The wine notice shows Cardon's text wherever it has no string of its own,
  // so it can never be dated before the notice it inherits from.
  it("is dated no earlier than the notice it inherits from, the same day in both languages", () => {
    const iso = (s: string) => s.match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? "";
    const wine = iso(all.privacy.en.effective);
    expect(wine).not.toBe("");
    expect(wine >= iso(privacy.en.effective)).toBe(true);
    const es = new Intl.DateTimeFormat("es-MX", { dateStyle: "long", timeZone: "UTC" }).format(new Date(wine));
    expect(all.privacy.es.effective).toContain(es);
  });

  it("does not carry Cardon's own page identity or Cardon-only services", () => {
    const s = flat(all);
    expect(s).not.toContain("cardondigital.com");
    expect(s).not.toMatch(/Growth Diagnostic|Diagnóstico de Crecimiento/);
  });

  it("keeps the consent and form promises the privacy page makes", () => {
    for (const l of ["en", "es"] as const) {
      expect(all.privacy[l].contactBody.length).toBeGreaterThan(500);
      expect(all.privacy[l].measureList.length).toBe(4);
    }
  });
});

// The wine notice inherits the sentence that points at the outreach section,
// so it must carry the section too (hq-59d1e).
it.each(["en", "es"] as const)("%s: the wine notice carries the outreach section", (l) => {
  expect(branded(privacyVino)[l].outreachBody).toBe(privacy[l].outreachBody);
});
