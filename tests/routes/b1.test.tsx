import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ContextType } from "react";
import { renderToString } from "react-dom/server";
import {
  createMemoryRouter,
  RouterProvider,
  UNSAFE_FrameworkContext as FrameworkContext,
} from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { FACTS } from "../../src/content-facts";
import { emptyProgress, type Progress } from "../../src/progress/progress";

const track = vi.hoisted(() => vi.fn());
vi.mock("../../src/analytics", () => ({ track }));

const DECKS = await vi.hoisted(async () => {
  const { createDeck } = await import("../fixtures/cards");
  const title = { tr: "Birinci deste", en: "Bread & butter", de: "Eins" };
  return [{ ...createDeck("eins", 1, 5), title }, createDeck("zwei", 2, 3)];
});

// The page must work without the cards (D67).
vi.mock("../../src/content-facts", async (original) => {
  const facts = await original<typeof import("../../src/content-facts")>();
  return {
    ...facts,
    FACTS: { ...facts.FACTS, decks: DECKS },
    CARD_IDS: DECKS.flatMap(({ cards }) => cards),
  };
});

const KEY = "deutschpass.progress";
const TODAY = "2026-03-10"; // a Tuesday

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(`${TODAY}T12:00`) });
  track.mockClear();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

/** Opens the page with a new copy of the app, like a real page load. */
async function open(url = "/en/b1") {
  cleanup();
  vi.resetModules();
  const { openApp } = await import("../app");
  return openApp(url);
}

const save = (progress: Partial<Progress>) =>
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
const goTo = (time: string) => {
  vi.setSystemTime(new Date(time));
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
};
const main = () => screen.getByRole("main");
const deckItems = (page: Element = main()) => [...page.querySelectorAll("li:has(h3)")];
/** The texts of each deck, in the order of the page. */
const deckTexts = (page?: Element) =>
  deckItems(page).map((item) =>
    [...item.querySelectorAll("h3, p")].map((element) => element.textContent),
  );

const STUDIED: Partial<Progress> = {
  cards: {
    "eins-001": { box: 1, due: TODAY },
    "eins-002": { box: 3, due: "2026-03-11" },
    "eins-003": { box: 4, due: "2026-03-09" },
    "removed-001": { box: 1, due: TODAY },
  },
  cardDay: { day: TODAY, newCards: 3, streak: 1 },
};

test.each([
  [
    "/tr/b1",
    [
      ["Birinci deste", "Çalıştığın kelime: 3 / 5", "2 tekrar"],
      ["Uydurma deste", "Çalıştığın kelime: 0 / 3"],
    ],
  ],
  [
    "/en/b1",
    [
      ["Bread & butter", "Words practiced: 3 / 5", "2 to repeat"],
      ["Invented deck", "Words practiced: 0 / 3"],
    ],
  ],
])("%s lists the decks in order with their progress, and nothing after them", async (...args) => {
  const [url, decks] = args;
  save(STUDIED);
  await open(url);
  expect(deckTexts()).toEqual(decks);
  // No note (D51) and no choice of the goal (D62).
  expect(main().querySelector("details, select")).toBeNull();
  expect([...main().querySelectorAll("*")].at(-1)!.closest("li")).toBe(deckItems().at(-1));
  expect(track).not.toHaveBeenCalled();
});

test("each deck is one link, named by its title, and ignores a second click", async () => {
  const router = await open();
  const [first, second] = deckItems() as HTMLElement[];
  const link = within(first).getByRole("link", { name: "Bread & butter" });
  expect(link.getAttribute("href")).toBe("/en/b1/cards/eins");
  expect(within(second).getByRole("link").getAttribute("href")).toBe("/en/b1/cards/zwei");

  // Of a double click on the link of the home page.
  fireEvent.click(link, { detail: 2 });
  await act(async () => {});
  expect(router.state.location.pathname).toBe("/en/b1");
  fireEvent.click(link, { detail: 1 });
  expect(router.state.location.pathname).toBe("/en/b1/cards/eins");
});

test("the word game has a box with its picture, after the mini lessons", async () => {
  await open("/tr/b1");
  const headings = screen.getAllByRole("heading", { level: 2 }).map((h2) => h2.textContent);
  expect(headings).toEqual(["Karışık deste", "Mini dersler", "Okuma ve dinleme", "Kelime oyunu", "Kelime desteleri"]);
  const box = screen.getByRole("heading", { name: "Kelime oyunu" }).closest("section")!;
  expect(within(box).getByText("Anlamından kelimeyi bul")).toBeDefined();
  expect(box.querySelector(".dark-box [aria-hidden]")!.textContent).toBe("WOT");
  expect(within(box).getByRole("link").textContent).toBe("Oyna");
  expect(within(box).getByRole("link").getAttribute("href")).toBe("/tr/b1/game");
  // jsdom has no layout: the area of the only link covers the box by these classes.
  expect([...box.classList]).toEqual(
    expect.arrayContaining(["relative", "[&_a]:after:absolute", "[&_a]:after:inset-0"]),
  );
});

test("progress from another tab shows up", async () => {
  await open();
  expect(deckTexts()[0]).toEqual(["Bread & butter", "Words practiced: 0 / 5"]);
  save(STUDIED);
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });
  expect(deckTexts()[0]).toContain("Words practiced: 3 / 5");
  expect(document.querySelector(".until-known")).toBeNull();
});

/** What is on screen, and what a screen reader reads instead. */
const streak = () => {
  const line = main().querySelector("p:has(svg)");
  return line && [...line.querySelectorAll("span")].map((span) => span.textContent);
};

test.each([
  ["/tr/b1", ["3 gün üst üste", "Üst üste 3 gün çalıştın"]],
  ["/en/b1", ["3 days in a row", "You practiced 3 days in a row"]],
])("%s shows the streak, and no week", async (url, streakTexts) => {
  save({ ...STUDIED, cardDay: { day: TODAY, newCards: 0, streak: 3 } });
  await open(url);
  expect(streak()).toEqual(streakTexts);
  expect(main().querySelectorAll("ul")).toHaveLength(1); // the decks
});

const [LESSON, NEXT] = [...FACTS.tips].sort((a, b) => a.order - b.order);
const LESSONS = FACTS.tips.length;
const allLessons = Object.fromEntries(FACTS.tips.map(({ slug }) => [slug, TODAY]));

test.each<[string, Progress["tips"], string[], [string, string][]]>([
  [
    "none", {}, ["Kısa kurallar, örnekler ve sorular", "İlk mini ders", LESSON.title.tr],
    [["Derse başla", `/${LESSON.slug}`], ["Tüm mini dersler", ""]],
  ],
  [
    "one", { [LESSON.slug]: TODAY, gone: TODAY }, [`1 / ${LESSONS} tamamlandı`, "Sıradaki mini ders", NEXT.title.tr],
    [["Derse başla", `/${NEXT.slug}`], ["Tüm mini dersler", ""]],
  ],
  ["all", allLessons, [`${LESSONS} / ${LESSONS} tamamlandı`], [["Tüm mini dersler", ""]]],
])("the box of the mini lessons with %s done", async (_, tips, texts, links) => {
  save({ tips });
  await open("/tr/b1");
  const box = within(screen.getByRole("heading", { name: "Mini dersler" }).parentElement!);
  for (const text of texts) expect(box.getByText(text)).toBeDefined();
  expect(
    box.getAllByRole("link").map((link) => [link.textContent, link.getAttribute("href")]),
  ).toEqual(links.map(([name, path]) => [name, `/tr/b1/lessons${path}`]));
  expect(track).not.toHaveBeenCalled();
});

test("the link to a lesson opens the lesson, not its running exercises", async () => {
  await open("/en/b1");
  const { startTipSession } = await import("../../src/b1/tip-session");
  act(() => startTipSession(LESSON.slug, 5));
  await act(async () => fireEvent.click(screen.getByRole("link", { name: "Start the lesson" })));
  expect(screen.getByRole("button", { name: "Go on with question 1" })).toBeDefined();
});

test("the streak goes on until the next day is over", async () => {
  save({ ...STUDIED, cardDay: { day: TODAY, newCards: 0, streak: 2 } });
  await open();
  goTo("2026-03-11T23:59");
  expect(streak()![0]).toBe("2 days in a row");
  goTo("2026-03-12T00:00");
  expect(streak()).toBeNull();
});

test("at midnight, the cards of the new day show up in the open page", async () => {
  save(STUDIED);
  await open();
  expect(deckTexts()[0]).toContain("2 to repeat");
  goTo("2026-03-11T00:00");
  expect(deckTexts()[0]).toContain("3 to repeat");
  expect(screen.getByText("Today: 8 cards")).toBeDefined(); // 5 of them new
});

test("a new user has no streak", async () => {
  await open();
  expect(streak()).toBeNull();
});

test("a streak of one day is singular", async () => {
  save(STUDIED);
  await open();
  expect(streak()).toEqual(["1 day", "You practiced on 1 day"]);
});

test("the page works without the cards, and starts a mixed session (D67)", async () => {
  save({ cards: { "eins-002": { box: 1, due: TODAY } } });
  vi.resetModules();
  vi.doMock("../../src/b1/decks", () => {
    throw new Error("The page German B1 imports the decks");
  });
  const { default: B1 } = await import("../../src/routes/b1");
  const { useCardSession } = await import("../../src/b1/card-session");
  const Mixed = () => <p>{useCardSession("mixed")!.cardIds.join(" ")}</p>;
  const router = createMemoryRouter(
    [{ path: "/en/b1", Component: B1 }, { path: "/en/b1/mixed", Component: Mixed }],
    { initialEntries: ["/en/b1"] },
  );
  const framework = { manifest: { routes: {} }, routeModules: {} } as unknown;
  const { container } = render(
    <FrameworkContext value={framework as ContextType<typeof FrameworkContext>}>
      <RouterProvider router={router} />
    </FrameworkContext>,
  );
  vi.doUnmock("../../src/b1/decks");
  expect(deckTexts(container)).toEqual([
    ["Bread & butter", "Words practiced: 1 / 5", "1 to repeat"],
    ["Invented deck", "Words practiced: 0 / 3"],
  ]);
  expect(container.querySelector("section")!.textContent).toContain("Today: 8 cards");
  fireEvent.click(screen.getByRole("button", { name: "Start" }));
  // The due card, then the new ones in turns, from the deck without a started card.
  expect((await screen.findByText(/^eins-002/)).textContent).toBe(
    "eins-002 zwei-001 eins-001 zwei-002 eins-003 zwei-003 eins-004 eins-005",
  );
});

/**
 * Without the framework around it, so PrefetchPageLinks would throw here: it reloads
 * the page if a file fails (D67).
 */
async function renderAlone(cards: () => object) {
  vi.resetModules();
  const load = vi.fn(cards);
  vi.doMock("../../src/components/flashcards", load);
  const { default: B1 } = await import("../../src/routes/b1");
  const router = createMemoryRouter([{ path: "/en/b1", Component: B1 }], {
    initialEntries: ["/en/b1"],
  });
  render(<RouterProvider router={router} />);
  await vi.waitFor(() => expect(load).toHaveBeenCalled());
  await act(async () => {});
  vi.doUnmock("../../src/components/flashcards");
  return load;
}

test("the page loads the cards in advance, once", async () => {
  const load = await renderAlone(() => ({ Flashcards: () => null }));
  goTo("2026-03-11T00:01");
  expect(load).toHaveBeenCalledTimes(1);
});

// An unhandled rejection would fail the run.
test("if the cards cannot be loaded, the page stays as it is", async () => {
  await renderAlone(() => {
    throw new Error("No connection");
  });
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("German B1");
  expect(deckTexts(document.body)).toHaveLength(2);
  expect(screen.getByRole("button", { name: "Start" })).toBeDefined();
});

test("the prerendered page has titles and totals, but nothing from storage", async () => {
  save(STUDIED);
  const read = vi.spyOn(Storage.prototype, "getItem");
  vi.resetModules();
  const { default: B1 } = await import("../../src/routes/b1");
  const page = document.createElement("div");
  page.innerHTML = renderToString(
    <RouterProvider
      router={createMemoryRouter([{ path: "/en/b1", Component: B1 }], {
        initialEntries: ["/en/b1"],
      })}
    />,
  );

  expect(read).not.toHaveBeenCalledWith(KEY); // the router reads its own key
  expect(deckTexts(page)[0]).toEqual(["Bread & butter", "Words practiced: 0 / 5"]);
  // app.css hides this from users with saved progress.
  const hidden = page.querySelector(".until-known")!;
  expect(hidden.contains(deckItems(page)[0])).toBe(true);
  expect(hidden.querySelector("button")!.textContent).toBe("Start");
  expect(hidden.querySelector("div[style]")).toBeNull(); // no empty bars
  expect(page.querySelector("link")).toBeNull(); // the cards do not hold it up
  expect(page.textContent).not.toMatch(/invented word|Monday|in a row/);
});
