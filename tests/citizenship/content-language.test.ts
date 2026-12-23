import { expect, test } from "vitest";
import { activeContentLanguage } from "../../src/citizenship/content-language";

test.each([
  [null, "tr", "de_tr"],
  [null, "en", "de_en"],
  ["de", "tr", "de"],
  ["de_en", "tr", "de_en"],
  ["de_tr", "en", "de_tr"],
] as const)("saved %s on a page in %s gives %s", (saved, language, expected) => {
  expect(activeContentLanguage(saved, language)).toBe(expected);
});
