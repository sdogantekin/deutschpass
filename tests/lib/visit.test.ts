import { act, cleanup, configure, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

vi.unmock("../../src/lib/visit"); // mocked in tests/setup.ts
vi.mock("../../src/analytics", () => ({ track: vi.fn() }));

const STORAGE_KEY = "deutschpass.uiLanguage";
let installed: boolean;

beforeEach(() => {
  installed = false;
  localStorage.clear();
  vi.resetModules(); // each test is a new page load
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: installed && query === "(display-mode: standalone)",
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});

afterEach(() => {
  cleanup();
  configure({ reactStrictMode: false });
  vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, "standalone");
});

async function load(path: string) {
  const { openApp } = await import("../app");
  const { track } = await import("../../src/analytics");
  const router = openApp(path);
  const visits = () =>
    vi.mocked(track).mock.calls.filter(([event]) => event === "visit_started").map(([, data]) => data);
  return { router, visits };
}

test.each([
  ["/tr", "home"],
  ["/tr/", "home"],
  ["/tr/test", "test"],
  ["/tr/test/exam", "test"],
  ["/tr/testing", "other"],
  ["/tr/b1", "b1"],
  ["/tr/b1/lessons/", "b1"],
  ["/tr/b1/mixed", "b1"],
  ["/tr/b1/game", "b1"],
  ["/tr/b1/cards/arbeit", "deck"],
  ["/TR/B1/Cards/arbeit", "deck"],
  ["/tr/b1/cards/no-such-deck", "deck"],
  ["/tr/b1/lessons/zukunft", "lesson"],
  ["/tr/progress", "other"],
  ["/tr/about", "other"],
  ["/tr/no-such-page", "other"],
])("the kind of %s is %s", async (path, page) => {
  const { kindOfPage } = await import("../../src/lib/visit");
  expect(kindOfPage(path)).toBe(page);
});

test("one event with the first page, also in strict mode, after a language switch, and on other pages", async () => {
  configure({ reactStrictMode: true });
  const { router, visits } = await load("/tr/b1/lessons/zukunft");
  const only = [{ language: "tr", page: "lesson", installed: false }];
  await waitFor(() => expect(visits()).toEqual(only));

  await act(() => router.navigate("/en/b1/lessons/zukunft"));
  await act(() => router.navigate("/en/test"));
  await act(() => router.navigate(-1));
  expect(router.state.location.pathname).toBe("/en/b1/lessons/zukunft");
  expect(visits()).toEqual(only);
});

test.each(["/", "/?lang=tr"])("%s counts as home, only after it has led on", async (path) => {
  if (path === "/") localStorage.setItem(STORAGE_KEY, "tr");
  const { visits } = await load(path);
  await waitFor(() => expect(visits()).toHaveLength(1));
  expect(visits()).toEqual([{ language: "tr", page: "home", installed: false }]);
});

test("a not-found page without a language does not count until the user goes on", async () => {
  const { router, visits } = await load("/no-such-page");
  await screen.findAllByRole("heading");
  expect(visits()).toEqual([]);
  await act(() => router.navigate("/en/about"));
  expect(visits()).toEqual([{ language: "en", page: "other", installed: false }]);
});

test.each(["Android", "an iPhone"])("the installed app is known on %s", async (device) => {
  if (device === "Android") installed = true;
  else Object.assign(navigator, { standalone: true });
  const { visits } = await load("/en");
  await waitFor(() => expect(visits()).toMatchObject([{ installed: true }]));
});
