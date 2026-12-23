import { expect, test } from "vitest";
import {
  translationLanguage,
  translationOf,
} from "../../src/citizenship/translation";

test("the content language decides the translation", () => {
  expect(translationLanguage("de")).toBeNull();
  expect(translationLanguage("de_tr")).toBe("tr");
  expect(translationLanguage("de_en")).toBe("en");
});

test("a translation is shown only if it adds something to the German", () => {
  const text = { de: "Hallo", tr: "Merhaba", en: "Hallo" };
  expect(translationOf(text, "tr")).toBe("Merhaba");
  expect(translationOf(text, "en")).toBeUndefined();
  expect(translationOf(text, null)).toBeUndefined();
  expect(translationOf({ de: "Hallo" }, "tr")).toBeUndefined();
});
