import type { RouteConfigEntry } from "@react-router/dev/routes";
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { track } from "../src/analytics";
import { LANGUAGES } from "../src/i18n/language";
import { FACTS } from "../src/content-facts";
import routeConfig from "../src/routes";
import { openApp } from "./app";

vi.mock("../src/analytics");

const NAMES = {
  tr: { menu: "Ana menü", tabs: ["Ana sayfa", "Vatandaşlık testi", "Almanca B1", "İlerlemem"] },
  en: { menu: "Main menu", tabs: ["Home", "Citizenship test", "German B1", "Progress"] },
};

beforeEach(() => {
  localStorage.clear();
  vi.mocked(track).mockClear();
});

const menu = (language: "tr" | "en" = "en") =>
  screen.queryByRole("navigation", { name: NAMES[language].menu });
const tab = (name: string) => within(menu()!).getByRole("link", { name });
const current = () =>
  within(menu()!)
    .getAllByRole("link")
    .filter((link) => link.getAttribute("aria-current") === "page")
    .map((link) => link.textContent);

test.each(LANGUAGES)("the menu in %s has four tabs, before the languages and the page", (language) => {
  openApp(`/${language}`);
  const links = within(menu(language)!).getAllByRole("link");
  expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual(
    ["", "/test", "/b1", "/progress"].map((path, index) => [
      NAMES[language].tabs[index],
      `/${language}${path}`,
    ]),
  );
  const order = [...document.querySelectorAll("header a, main")];
  expect(order.indexOf(links[0])).toBe(1); // after the logo
  expect(order.indexOf(links[3])).toBe(4);
  expect(order.at(-1)).toBe(screen.getByRole("main"));
});

test.each([
  ["", "Home"],
  ["/", "Home"],
  ["/test", "Citizenship test"],
  ["/test/results", "Citizenship test"],
  ["/test/review", "Citizenship test"],
  ["/b1", "German B1"],
  ["/b1/lessons", "German B1"],
  ["/b1/lessons/", "German B1"],
  ["/progress", "Progress"],
  ["/about", undefined],
  ["/impressum", undefined],
  ["/datenschutz", undefined],
  ["/no-such-page", undefined],
])("on /en%s the current tab is %s", (path, name) => {
  openApp(`/en${path}`);
  expect(current()).toEqual(name ? [name] : []);
});

test.each([
  "/test/exam", "/test/practice", "/test/study", "/test/study/",
  "/b1/mixed", "/b1/game", "/b1/cards/arbeit", "/b1/lessons/satzbau",
])("on /en%s there is no menu, but a way back", (path) => {
  openApp(`/en${path}`);
  expect(menu()).toBeNull();
  expect(
    within(screen.getByRole("main")).getAllByRole("link")
      .some((link) => /^\/en\/(test|b1)$/.test(link.getAttribute("href")!)),
  ).toBe(true);
});

// Every page below the language: its tab, "none" without a current tab, or "no menu" (D65).
const PAGES: Record<string, string> = {
  "": "Home",
  "/test": "Citizenship test",
  "/test/study": "no menu",
  "/test/practice": "no menu",
  "/test/exam": "no menu",
  "/test/results": "Citizenship test",
  "/test/review": "Citizenship test",
  "/b1": "German B1",
  "/b1/cards/:deckId": "no menu",
  "/b1/mixed": "no menu",
  "/b1/game": "no menu",
  "/b1/lessons": "German B1",
  "/b1/lessons/:slug": "no menu",
  "/b1/texts": "German B1",
  "/b1/texts/:slug": "no menu",
  "/progress": "Progress",
  "/about": "none",
  "/impressum": "none",
  "/datenschutz": "none",
  "/*": "none",
};

/** The addresses of all pages in the route file. A layout with an index is one page. */
const pathsOf = (routes: RouteConfigEntry[], parent = ""): string[] =>
  routes.flatMap(({ path, children }) => {
    const url = path ? `${parent}/${path}` : parent;
    return children ? pathsOf(children, url) : [url];
  });

test("every page of the route file has the decided menu, in both languages", () => {
  const paths = pathsOf(routeConfig);
  for (const language of LANGUAGES) {
    const pages = paths
      .filter((path) => path.split("/")[1] === language)
      .map((path) => path.slice(3));
    // A new page needs a decision in the table above.
    expect(pages.sort()).toEqual(Object.keys(PAGES).sort());
    for (const page of pages) {
      const url = `/${language}${page}`
        .replace(":deckId", FACTS.decks[0].id)
        .replace("texts/:slug", `texts/${FACTS.texts[0].slug}`)
        .replace(":slug", FACTS.tips[0].slug)
        .replace("*", "no-such-page");
      openApp(url);
      const nav = menu(language);
      const index = NAMES.en.tabs.indexOf(PAGES[page]);
      const names = [...(nav?.querySelectorAll("[aria-current=page]") ?? [])]
        .map((link) => link.textContent);
      expect([url, !!nav, names]).toEqual([
        url, PAGES[page] !== "no menu", index < 0 ? [] : [NAMES[language].tabs[index]],
      ]);
      cleanup();
    }
  }
});

test.each([["tr", "en"], ["en", "tr"]] as const)(
  "from %s through all tabs, with a switch to %s and back on each page",
  async (language, other) => {
    const router = openApp(`/${language}`);
    const heading = () => screen.getByRole("heading", { level: 1 }).textContent;
    const click = async (link: HTMLElement, url: string) => {
      fireEvent.click(link, { detail: 1 });
      await waitFor(() => expect(router.state.location.pathname).toBe(url));
    };
    const switchTo = (to: "tr" | "en") =>
      screen.getByRole("link", { name: { tr: "TR Türkçe", en: "EN English" }[to] });
    const expectPage = (at: "tr" | "en", index: number) => {
      const links = within(menu(at)!).getAllByRole("link");
      expect(links.map((link) => link.textContent)).toEqual(NAMES[at].tabs);
      expect(links.map((link) => link.getAttribute("aria-current"))).toEqual(
        links.map((_, place) => (place === index ? "page" : null)),
      );
    };

    // The last tab leads back to the first page.
    for (const [index, path] of [[1, "/test"], [2, "/b1"], [3, "/progress"], [0, ""]] as const) {
      await click(
        within(menu(language)!).getByRole("link", { name: NAMES[language].tabs[index] }),
        `/${language}${path}`,
      );
      expectPage(language, index);
      const before = heading();
      await click(switchTo(other), `/${other}${path}`);
      expectPage(other, index);
      expect(heading()).not.toBe(before);
      await click(switchTo(language), `/${language}${path}`);
      expectPage(language, index);
      expect(heading()).toBe(before);
    }
  },
);

test("a tab opens its page, moves the focus to the heading, and becomes the current one", async () => {
  const router = openApp("/en");
  await userEvent.click(tab("German B1"));
  expect(router.state.location.pathname).toBe("/en/b1");
  expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
  expect(current()).toEqual(["German B1"]);
});

const TEST = { module: "citizenship_test", source: "menu" };
const B1 = { module: "b1", source: "menu" };
const PROGRESS = { module: "progress", source: "menu" };

test.each([
  ["/en", "Citizenship test", TEST],
  ["/en", "German B1", B1],
  ["/en", "Progress", PROGRESS],
  ["/en/about", "German B1", B1],
  ["/en/b1/lessons", "Citizenship test", TEST],
  ["/en/test/results", "Progress", PROGRESS],
  ["/en/progress", "German B1", B1],
])("on %s, the tab %s sends one event", async (url, name, properties) => {
  openApp(url);
  expect(track).not.toHaveBeenCalled(); // nothing on showing the page
  await userEvent.dblClick(tab(name));
  expect(track).toHaveBeenCalledExactlyOnceWith("module_selected", properties);
});

test.each([
  ["/en/test", "Citizenship test"],
  ["/en/test/review", "Citizenship test"],
  ["/en/b1/lessons", "German B1"],
  ["/en/progress", "Progress"],
  ["/en/b1", "Home"],
  ["/en", "Home"],
])("on %s, the tab %s sends nothing", async (url, name) => {
  openApp(url);
  await userEvent.click(tab(name));
  expect(track).not.toHaveBeenCalled();
});

test("the logo, Back, and the second click of a double click send nothing", async () => {
  const router = openApp("/en/b1");
  fireEvent.click(tab("Progress"), { detail: 2 });
  await act(async () => {});
  expect(router.state.location.pathname).toBe("/en/b1");

  await userEvent.click(screen.getByRole("link", { name: "Deutschpass" }));
  expect(router.state.location.pathname).toBe("/en");
  await act(() => router.navigate(-1));
  expect(router.state.location.pathname).toBe("/en/b1");
  expect(track).not.toHaveBeenCalled();
});

test("on a slow connection, a tapped tab looks current at once, and is it when the page is there", async () => {
  let finish = () => {};
  const until = new Promise<null>((resolve) => (finish = () => resolve(null)));
  openApp("/en/test", { file: "routes/b1.tsx", until });
  const shown = () => menu()!.querySelector("[data-shown]")!.textContent;
  const pending = () => [...document.querySelectorAll("[data-pending]")].map((link) => link.textContent);
  expect([shown(), current(), pending()]).toEqual(["Citizenship test", ["Citizenship test"], []]);

  fireEvent.click(tab("German B1"));
  await waitFor(() => expect(shown()).toBe("German B1"));
  expect(current()).toEqual(["Citizenship test"]);
  expect(pending()).toEqual(["German B1"]); // app.css shows it

  await act(async () => finish());
  await waitFor(() => expect(current()).toEqual(["German B1"]));
  expect(shown()).toBe("German B1");
  expect(pending()).toEqual([]);
});
