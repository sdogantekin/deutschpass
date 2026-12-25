import { afterEach, expect, test, vi } from "vitest";
import {
  detectLanguage,
  languageFromPath,
  readSavedLanguage,
  saveLanguage,
  switchLanguagePath,
} from "../../src/i18n/language";

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

test.each([
  ["/tr", "tr"],
  ["/tr/", "tr"],
  ["/en/about/", "en"],
  ["/TR/about", "tr"],
  ["/", undefined],
  ["/about", undefined],
  ["/trend", undefined],
])("languageFromPath(%s) is %s", (pathname, expected) => {
  expect(languageFromPath(pathname)).toBe(expected);
});

test.each([
  ["/tr", "en", "/en"],
  ["/tr/", "en", "/en"],
  ["/en/about/", "tr", "/tr/about"],
  ["/en/about", "en", "/en/about"],
  ["/tr/tr", "en", "/en/tr"],
  ["/about", "tr", "/tr"],
] as const)("switchLanguagePath(%s, %s) is %s", (pathname, to, expected) => {
  expect(switchLanguagePath(pathname, to)).toBe(expected);
});

test.each([
  [undefined, "", "tr", "tr"],
  [undefined, "", "tr-TR", "tr"],
  [undefined, "", "en-US", "en"],
  [undefined, "", "de-DE", "en"],
  ["en", "", "tr-TR", "en"],
  ["tr", "", "en-US", "tr"],
  // The language in which the app was installed (D70).
  [undefined, "?lang=tr", "de-DE", "tr"],
  [undefined, "?lang=en", "tr-TR", "en"],
  ["en", "?lang=tr", "tr-TR", "en"],
  [undefined, "?lang=de", "tr-TR", "tr"],
] as const)("detectLanguage(%s, %j, %s) is %s", (saved, search, browser, expected) => {
  expect(detectLanguage(saved, search, browser)).toBe(expected);
});

test("a saved language can be read again", () => {
  saveLanguage("tr");
  expect(localStorage.getItem("deutschpass.uiLanguage")).toBe("tr");
  expect(readSavedLanguage()).toBe("tr");
});

test("no saved value or an invalid one counts as no choice", () => {
  expect(readSavedLanguage()).toBeUndefined();
  localStorage.setItem("deutschpass.uiLanguage", "de");
  expect(readSavedLanguage()).toBeUndefined();
});

test("blocked storage does not throw", () => {
  const blocked = () => {
    throw new Error("blocked");
  };
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);

  expect(readSavedLanguage()).toBeUndefined();
  expect(() => saveLanguage("tr")).not.toThrow();
});
