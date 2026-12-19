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
