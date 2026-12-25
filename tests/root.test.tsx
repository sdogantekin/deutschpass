import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { getT } from "../src/i18n";
import { LANGUAGES, saveLanguage } from "../src/i18n/language";
import { BilingualPage } from "../src/components/bilingual-page";
import { HydrateFallback, meta as fallbackMeta } from "../src/root";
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
  ["/b1/mixed", "mixed"],
  ["/b1/game", "game"],
  ["/b1/lessons", "tips"],
  ["/about", "about"],
  ["/impressum", "impressum"],
  ["/datenschutz", "datenschutz"],
  ["/no-such-page", "notFound"],
  ["/about/no-such-page", "notFound"],
  ["/test/no-such-page", "notFound"],
  ["/b1/no-such-page", "notFound"],
  ["/b1/cards/no-such-deck", "notFound"],
  ["/b1/lessons/no-such-tip", "notFound"],
  ["/b1/cards", "notFound"], // only on Vercel, there is a redirect (D49)
] as const;

const heading = () => screen.getByRole("heading", { level: 1 });
const hrefs = (links: HTMLElement[]) =>
  links.map((link) => link.getAttribute("href"));

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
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

function expectBilingualFooter() {
  const footer = within(screen.getByRole("contentinfo"));
  for (const language of LANGUAGES) {
    const [independence] = DISCLAIMER_PHRASES[language];
    expect(footer.getByText(independence).closest("[lang]")!.getAttribute("lang")).toBe(language);
  }
  expect(hrefs(footer.getAllByRole("link"))).toEqual(
    LANGUAGES.flatMap((language) =>
      ["about", "impressum", "datenschutz"].map((page) => `/${language}/${page}`),
    ),
  );
}

function expectBilingualNotFound() {
  expect(
    screen.getAllByRole("heading", { level: 2 }).map((h2) => h2.textContent),
  ).toEqual(["Sayfa bulunamadı", "Page not found"]);
  expect(hrefs(within(screen.getByRole("main")).getAllByRole("link"))).toEqual(["/tr", "/en"]);
  expect(screen.queryByRole("banner")).toBeNull();
  expectBilingualFooter();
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

test("/ has the independence notice and the legal links in both languages", () => {
  const { container } = render(<BilingualPage page="languageRedirect" />, { wrapper: MemoryRouter });
  expectBilingualFooter();
  // app.css hides it from returning users, who go on at once (D70).
  expect(container.firstElementChild!.className).toBe("until-progress");
});

test("the 404.html fallback shows not-found in both languages, also in its title", () => {
  render(<HydrateFallback />, { wrapper: MemoryRouter });
  expectBilingualNotFound();
  expect(document.querySelector(".until-progress")).toBeNull();
  expect(fallbackMeta()).toEqual([
    { title: "Sayfa bulunamadı | Page not found | Deutschpass" },
    { name: "robots", content: "noindex" },
  ]);
});

test.each(LANGUAGES)(
  "the footer in %s shows the independence notice and the legal links",
  (language) => {
    openApp(`/${language}`);
    const footer = within(screen.getByRole("contentinfo"));

    // The other notice is on the About page only (D51).
    const [independence, translations] = DISCLAIMER_PHRASES[language];
    expect(footer.getByText(independence)).toBeDefined();
    expect(footer.queryByText(translations)).toBeNull();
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

  await waitFor(() =>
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
  await user.click(within(screen.getByRole("main")).getByRole("link", { name: /^Vatandaşlık testi/ }));

  await act(() => router.navigate(-1));

  expect(heading().textContent).toBe("Alman vatandaşlığına kendi dilinde hazırlan");
  expect(document.activeElement).toBe(heading());
});

/**
 * jsdom has no layout: the page is scrolled, and only the elements that match are
 * in view, wherever they are.
 */
function showOnly(selector: string) {
  vi.stubGlobal("scrollY", 300);
  const all = () => [...document.querySelectorAll("*")];
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
    function (this: Element) {
      return new DOMRect(0, all().indexOf(this), 0, 0);
    },
  );
  vi.spyOn(document, "elementFromPoint").mockImplementation((_, y) => {
    const element = all()[y];
    return element.matches(selector) ? element : null;
  });
}

test("going back to a scrolled page focuses the link used there, without scrolling", async () => {
  const user = userEvent.setup();
  const router = openApp("/en");
  const footerLink = () => screen.getByRole("link", { name: "About" });
  await user.click(footerLink());
  await user.click(screen.getByRole("link", { name: /Impressum/ }));
  showOnly("a");
  const focus = vi.spyOn(HTMLElement.prototype, "focus");

  await act(() => router.navigate(-1));
  expect(document.activeElement).toBe(
    screen.getByRole("link", { name: /Impressum/ }),
  );

  await act(() => router.navigate(-1));
  expect(router.state.location.pathname).toBe("/en");
  expect(document.activeElement).toBe(footerLink());

  // Forward too: each history entry has its own link.
  await act(() => router.navigate(1));
  expect(document.activeElement).toBe(
    screen.getByRole("link", { name: /Impressum/ }),
  );
  expect(focus.mock.calls).toEqual(Array(3).fill([{ preventScroll: true }]));
});

test("going back to the top of a page focuses its heading, even if it is only for screen readers", async () => {
  const user = userEvent.setup();
  const router = openApp("/en/about");
  await user.click(screen.getByRole("link", { name: /Impressum/ }));
  showOnly("a");
  vi.stubGlobal("scrollY", 0);

  await act(() => router.navigate(-1));

  expect(document.activeElement).toBe(heading());
});

test("of several links to the same page, the used one gets the focus", async () => {
  const user = userEvent.setup();
  const router = openApp("/en/test/review"); // two links to the test home
  const settings = () => screen.getByRole("link", { name: "Choose your state" });
  await screen.findByText("Choose your state");
  await user.click(settings());
  showOnly("a");

  await act(() => router.navigate(-1));

  expect(document.activeElement).toBe(settings());
});

test("if the used link is out of view, the first link or heading in view gets the focus", async () => {
  const user = userEvent.setup();
  const router = openApp("/en/about");
  await user.click(screen.getByRole("link", { name: /Impressum/ }));
  showOnly("h2, footer a[href$=about]");

  await act(() => router.navigate(-1));

  expect(document.activeElement).toBe(
    screen.getAllByRole("heading", { level: 2 })[0],
  );
});

test("a normal navigation focuses the heading, even if only other things are in view", async () => {
  const user = userEvent.setup();
  openApp("/en/about");
  showOnly("a, h2");

  await user.click(screen.getByRole("link", { name: /Impressum/ }));

  expect(heading().textContent).toContain("Impressum");
  expect(document.activeElement).toBe(heading());
});

test.each([
  ["nothing", "none"],
  ["only another footer link", "footer a[href$=about]"],
])("going back focuses the heading if %s is in view", async (_, selector) => {
  const user = userEvent.setup();
  const router = openApp("/en/about");
  await user.click(screen.getByRole("link", { name: /Impressum/ }));
  showOnly(selector);

  await act(() => router.navigate(-1));

  expect(heading().textContent).toBe("About");
  expect(document.activeElement).toBe(heading());
});

const HOME = { tr: "Ana sayfa", en: "Home" };
const B1 = { tr: "Almanca B1", en: "German B1" };
const TEST = { tr: "Vatandaşlık testi", en: "Citizenship test" };

test.each(
  LANGUAGES.flatMap((language) => [
    ...["study", "practice", "exam", "results", "review"].map((page) => ({
      url: `/${language}/test/${page}`,
      language,
      section: TEST[language],
      sectionUrl: `/${language}/test`,
    })),
    ...["mixed", "cards/arbeit"].map((page) => ({
      url: `/${language}/b1/${page}`,
      language,
      section: B1[language],
      sectionUrl: `/${language}/b1`,
    })),
  ]),
)("$url shows the path from the home page above its heading", ({ url, language, section, sectionUrl }) => {
  openApp(url);
  const main = within(screen.getByRole("main"));
  const path = main.getByRole("navigation", { name: { tr: "Sayfa yolu", en: "Page path" }[language] });
  const items = within(within(path).getByRole("list")).getAllByRole("listitem");
  expect(items).toHaveLength(2);
  expect(
    items.map((item) => {
      const link = within(item).getByRole("link");
      return [link.textContent, link.getAttribute("href")];
    }),
  ).toEqual([
    [HOME[language], `/${language}`],
    [section, sectionUrl],
  ]);
  expect(path.contains(heading())).toBe(false);
  expect(main.queryByRole("link", { name: /^Back to|dön$/ })).toBeNull();
});

test.each(["test", "b1", "about", "impressum", "datenschutz"])("/en/%s has no path and no link home, the menu has it", (page) => {
  openApp(`/en/${page}`);
  expect(screen.getByRole("main").querySelector('a[href="/en"]')).toBeNull();
  expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/en");
  expect(within(screen.getByRole("main")).queryByRole("navigation")).toBeNull();
});

test.each(
  LANGUAGES.flatMap((language) => [
    ...["test/study", "test/practice", "test/exam", "test/results", "test/review"].flatMap((page) => [
      { url: `/${language}/${page}`, to: `/${language}/test`, name: TEST[language] },
      { url: `/${language}/${page}`, to: `/${language}`, name: HOME[language] },
    ]),
    ...["b1/mixed", "b1/cards/arbeit", "b1/game"].flatMap((page) => [
      { url: `/${language}/${page}`, to: `/${language}/b1`, name: B1[language] },
      { url: `/${language}/${page}`, to: `/${language}`, name: HOME[language] },
    ]),
  ]),
)("$url has a link to $to above its heading", async ({ url, to, name }) => {
  const router = openApp(url);
  const link = within(screen.getByRole("main")).getByRole("link", { name });
  expect(
    link.compareDocumentPosition(heading()) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();

  // The second click of a double click on the link that led here.
  fireEvent.click(link, { detail: 2 });
  await act(async () => {});
  expect(router.state.location.pathname).toBe(url);

  vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 1000 }); // not a double tap
  await userEvent.click(link);
  expect(router.state.location.pathname).toBe(to);
});

test("leaving a page without a language focuses the new heading", async () => {
  const router = openApp("/no-such-page");

  await act(() => router.navigate("/tr"));

  expect(heading().textContent).toBe("Alman vatandaşlığına kendi dilinde hazırlan");
  expect(document.activeElement).toBe(heading());
});

test("a language switch translates the page and keeps focus on the switcher", async () => {
  const user = userEvent.setup();
  const router = openApp("/tr/about");
  const english = screen.getByRole("link", { name: "EN English" });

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
