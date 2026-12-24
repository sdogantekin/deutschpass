import { expect, test } from "vitest";
import { activeContentLanguage } from "../../src/citizenship/content-language";

test.each([
  [null, "tr", "de_tr"],
  [null, "en", "de_en"],
  ["de", "tr", "de"],
  ["de", "en", "de"],
  // Only "hidden" is a choice. The language is the one of the page.
  ["de_en", "tr", "de_tr"],
  ["de_tr", "tr", "de_tr"],
  ["de_tr", "en", "de_en"],
  ["de_en", "en", "de_en"],
] as const)("saved %s on a page in %s gives %s", (saved, language, expected) => {
  expect(activeContentLanguage(saved, language)).toBe(expected);
});
