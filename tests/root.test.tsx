import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { getT } from "../src/i18n";
import { LANGUAGES, saveLanguage } from "../src/i18n/language";
import { HydrateFallback } from "../src/root";
import { pageMeta } from "../src/lib/page-meta";
import { metaOf, openApp } from "./app";
import { DISCLAIMER_PHRASES } from "./disclaimers";

const PAGES = [
  ["", "home"],
  ["/test", "test"],
  ["/test/study", "study"],
  ["/test/practice", "practice"],
  ["/test/exam", "exam"],
  ["/test/results", "results"],
  ["/test/review", "review"],
  ["/b1", "b1"],
  ["/about", "about"],
  ["/impressum", "impressum"],
  ["/datenschutz", "datenschutz"],
  ["/no-such-page", "notFound"],
  ["/about/no-such-page", "notFound"],
  ["/test/no-such-page", "notFound"],
] as const;

const heading = () => screen.getByRole("heading", { level: 1 });
const hrefs = (links: HTMLElement[]) =>
  links.map((link) => link.getAttribute("href"));

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

test.each(
  LANGUAGES.flatMap((language) =>
    PAGES.map(([path, page]) => ({ language, url: `/${language}${path}`, page })),
  ),
)("$url shows the $page page inside the shell", ({ language, url, page }) => {
  const t = getT(language);
  openApp(url);

  const main = screen.getByRole("main");
  expect(within(main).getByRole("heading", { level: 1 }).textContent).toBe(
    t(`pages.${page}.heading`),
  );
  expect(metaOf(url)).toEqual(pageMeta(url, page));
  expect(
    within(screen.getByRole("banner"))
      .getByRole("link", { name: "Deutschpass" })
      .getAttribute("href"),
  ).toBe(`/${language}`);
  expect(screen.getByRole("contentinfo")).toBeDefined();
  expect(
    screen.getByRole("link", { name: t("skipLink") }).getAttribute("href"),
  ).toBe(`#${main.id}`);
});

test.each(LANGUAGES)("the not-found page in %s links to its home page", (language) => {
  openApp(`/${language}/no-such-page`);

  expect(
    hrefs(within(screen.getByRole("main")).getAllByRole("link")),
  ).toEqual([`/${language}`]);
});

function expectBilingualNotFound() {
  expect(
    screen.getAllByRole("heading", { level: 2 }).map((h2) => h2.textContent),
  ).toEqual(["Sayfa bulunamadı", "Page not found"]);
  expect(hrefs(screen.getAllByRole("link"))).toEqual(["/tr", "/en"]);
  expect(screen.queryByRole("banner")).toBeNull();
  expect(screen.queryByRole("contentinfo")).toBeNull();
}

test.each(["/about", "/de", "/no/such/page"])(
  "%s has no language, so it shows not-found in both languages without the shell",
  (url) => {
    openApp(url);
    expectBilingualNotFound();
    expect(metaOf(url)).toEqual(pageMeta(url, "notFound"));
  },
);

test("/ has its own title and description", () => {
  expect(metaOf("/")).toEqual(pageMeta("/", "languageRedirect"));
});

test("the 404.html fallback shows not-found in both languages", () => {
  render(<HydrateFallback />, { wrapper: MemoryRouter });
  expectBilingualNotFound();
});

test.each(LANGUAGES)(
  "the footer in %s shows both disclaimers and the legal links",
  (language) => {
    openApp(`/${language}`);
    const footer = within(screen.getByRole("contentinfo"));

    for (const phrase of DISCLAIMER_PHRASES[language]) {
      expect(footer.getByText(phrase)).toBeDefined();
    }
    expect(hrefs(footer.getAllByRole("link"))).toEqual([
      `/${language}/about`,
      `/${language}/impressum`,
      `/${language}/datenschutz`,
    ]);
  },
);

test("opening an English link ignores and keeps a saved Turkish choice", () => {
  saveLanguage("tr");

  const router = openApp("/en/about");

  expect(router.state.location.pathname).toBe("/en/about");
  expect(heading().textContent).toBe("About");
  expect(localStorage.getItem("deutschpass.uiLanguage")).toBe("tr");
});

test("the first load does not move focus", () => {
  openApp("/tr/about");
  expect(document.activeElement).toBe(document.body);
});

test("the redirect from / does not move focus", async () => {
  saveLanguage("tr");
  const router = openApp("/");

  await vi.waitFor(() =>
    expect(router.state.location.pathname).toBe("/tr"),
  );
  expect(await screen.findByRole("banner")).toBeDefined();
  expect(document.activeElement).toBe(document.body);
});

test("opening another page focuses its heading without scrolling to it", async () => {
  const user = userEvent.setup();
  openApp("/en");
  const focus = vi.spyOn(HTMLElement.prototype, "focus");

  await user.click(screen.getByRole("link", { name: "About" }));

  expect(heading().textContent).toBe("About");
  expect(document.activeElement).toBe(heading());
  const headingCalls = focus.mock.calls.filter(
    (_, call) => focus.mock.contexts[call] === heading(),
  );
  expect(headingCalls).toEqual([[{ preventScroll: true }]]);
});

test("going back focuses the heading of the earlier page", async () => {
  const user = userEvent.setup();
  const router = openApp("/tr");
  await user.click(screen.getByRole("link", { name: /^Vatandaşlık testi/ }));

  await act(() => router.navigate(-1));

  expect(heading().textContent).toBe("Alman vatandaşlığına hazırlan");
  expect(document.activeElement).toBe(heading());
});

test("leaving a page without a language focuses the new heading", async () => {
  const router = openApp("/no-such-page");

  await act(() => router.navigate("/tr"));

  expect(heading().textContent).toBe("Alman vatandaşlığına hazırlan");
  expect(document.activeElement).toBe(heading());
});

test("a language switch translates the page and keeps focus on the switcher", async () => {
  const user = userEvent.setup();
  const router = openApp("/tr/about");
  const english = screen.getByRole("link", { name: "English" });

  await user.click(english);

  expect(router.state.location.pathname).toBe("/en/about");
  expect(heading().textContent).toBe("About");
  expect(
    within(screen.getByRole("contentinfo")).getByText(DISCLAIMER_PHRASES.en[0]),
  ).toBeDefined();
  expect(document.activeElement).toBe(english);

  // The same page counts as unchanged only for the switch itself.
  await act(() => router.navigate("/en/b1"));
  expect(document.activeElement).toBe(heading());
});
