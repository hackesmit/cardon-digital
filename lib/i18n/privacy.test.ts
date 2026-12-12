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
