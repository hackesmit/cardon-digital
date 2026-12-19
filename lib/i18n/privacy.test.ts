import { expect, it } from "vitest";
import { privacy } from "./privacy";

it.each(["es", "en"] as const)("provides the Cardon privacy disclosures in %s", (locale) => {
  const text = Object.values(privacy[locale]).join(" ");
  expect(text).toMatch(/Daniel Hack/);
  expect(text).toMatch(locale === "es" ? /responsable/ : /controller/);
  expect(text).toContain("Final de Calle Plata S/N, Ensenada, Baja California, 22766");
  expect(text).toMatch(/ARCO/);
  expect(text).toMatch(locale === "es" ? /20 días hábiles/ : /20 business days/);
  expect(text).toContain("Secretaría Anticorrupción y Buen Gobierno");
  expect(text).toMatch(locale === "es" ? /no responde.*Do Not Track/ : /does not respond.*Do Not Track/);
});

// The request itself (LFPDPPP ARCO): channel, identity, representative, data.
// Emptying `procedure` used to leave this file green (hq-kp099).
it.each([
  ["es", [/correo de contacto/, /su nombre/, /acrediten su identidad/, /representante/, /Describa los datos/]],
  ["en", [/Email the contact below/, /your name/, /proving your identity/, /represents you/, /Describe the data/]],
] as const)("says how to file an ARCO request in %s", (locale, steps) => {
  expect(privacy[locale].procedureH).toMatch(/ARCO/);
  for (const step of steps) expect(privacy[locale].procedure).toMatch(step);
});

// Cold outreach (hq-59d1e): the notice an outreach email links must say where
// the address came from, what it is used for and how to stop it.
it.each([
  ["es", [/DENUE/, /INEGI/, /Google Maps/, /redes sociales/, /ofrecerles/, /responda «no»/, /48 horas/, /Daniel Hack/]],
  ["en", [/DENUE/, /INEGI/, /Google Maps/, /social pages/, /to offer them/, /reply “no”/, /48 hours/, /Daniel Hack/]],
] as const)("discloses business outreach in %s", (locale, claims) => {
  for (const claim of claims) expect(privacy[locale].outreachBody).toMatch(claim);
});

it("no longer promises not to add anyone to a list they did not ask for", () => {
  expect(privacy.es.contactBody).not.toMatch(/listas de correo que no pidió/);
  expect(privacy.en.contactBody).not.toMatch(/mailing lists you did not ask for/);
});
