import { readFileSync } from "node:fs";
import { screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { track } from "../../src/analytics";
import { openApp } from "../app";

vi.mock("../../src/analytics");

const STORAGE_KEY = "deutschpass.uiLanguage";

beforeEach(() => {
  vi.mocked(track).mockClear();
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

function setBrowserLanguage(language: string) {
  vi.spyOn(navigator, "language", "get").mockReturnValue(language);
}

const HOME_TEXT = {
  tr: "Ücretsiz. Üyelik gerekmez.",
  en: "Free. No sign-up needed.",
};

test.each([
  { saved: "tr", browser: "en-US", expected: "tr" },
  { saved: "en", browser: "tr-TR", expected: "en" },
  { saved: null, browser: "tr-TR", expected: "tr" },
  { saved: null, browser: "tr", expected: "tr" },
  { saved: null, browser: "en-US", expected: "en" },
  { saved: null, browser: "de-DE", expected: "en" },
  { saved: "de", browser: "tr-TR", expected: "tr" },
  { saved: "", browser: "tr-TR", expected: "tr" },
  { saved: '{"language":"tr"}', browser: "en-US", expected: "en" },
] as const)(
  "/ with saved choice $saved in a $browser browser opens /$expected",
  async ({ saved, browser, expected }) => {
    if (saved !== null) localStorage.setItem(STORAGE_KEY, saved);
    setBrowserLanguage(browser);

    const router = openApp("/");

    expect(await screen.findByText(HOME_TEXT[expected])).toBeDefined();
    expect(router.state.location.pathname).toBe(`/${expected}`);
    // The automatic choice is not the user's choice: it is not saved or tracked.
    expect(localStorage.getItem(STORAGE_KEY)).toBe(saved);
    expect(track).not.toHaveBeenCalled();
  },
);

test.each(["tr", "en"] as const)("the installed app starts in %s on a German phone", async (language) => {
  setBrowserLanguage("de-DE");
  const { start_url } = JSON.parse(readFileSync(`public/${language}.webmanifest`, "utf8"));
  const router = openApp(start_url);
  expect(await screen.findByText(HOME_TEXT[language])).toBeDefined();
  expect(router.state.location.search).toBe("");
});

test("the installed app starts in the saved language, if it is another one", async () => {
  localStorage.setItem(STORAGE_KEY, "en");
  openApp("/?lang=tr");
  expect(await screen.findByText(HOME_TEXT.en)).toBeDefined();
});

test("/ uses the browser language when storage is blocked", async () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  setBrowserLanguage("tr-TR");

  openApp("/");

  expect(await screen.findByText(HOME_TEXT.tr)).toBeDefined();
});

test("the redirect replaces / in the history, so Back does not return to it", async () => {
  setBrowserLanguage("tr-TR");

  const router = openApp("/");

  await screen.findByText(HOME_TEXT.tr);
  expect(router.state.historyAction).toBe("REPLACE");
});
