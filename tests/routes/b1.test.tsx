import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { FACTS } from "../../src/content-facts";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import { createDeck } from "../fixtures/cards";

const track = vi.hoisted(() => vi.fn());
vi.mock("../../src/analytics", () => ({ track }));

const DECKS = [createDeck("eins", 1, 5), createDeck("zwei", 2, 3)];
DECKS[0].title = { tr: "Birinci deste", en: "Bread & butter", de: "Eins" };

vi.mock("../../src/b1/decks", () => ({
  DECKS,
  ALL_CARDS: DECKS.flatMap(({ cards }) => cards),
}));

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
const saved = (): Progress => JSON.parse(localStorage.getItem(KEY)!);
const goTo = (time: string) => {
  vi.setSystemTime(new Date(time));
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
};
const main = () => screen.getByRole("main");
const goalSelect = () => screen.getByRole<HTMLSelectElement>("combobox", { hidden: true });
const deckItems = (page: Element = main()) => [...page.querySelectorAll("li:has(h3)")];
/** The texts of each deck, in the order of the page. */
const deckTexts = (page?: Element) =>
  deckItems(page).map((item) =>
    [...item.querySelectorAll("h3, p")].map((element) => element.textContent),
  );
const barWidths = () =>
  deckItems().map(
    (item) => item.querySelector<HTMLElement>("[aria-hidden] > [style]")?.style.width,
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
      ["Uydurma deste", "3 kelime"],
    ],
    "Her gün 10 yeni kelime",
  ],
  [
    "/en/b1",
    [
      ["Bread & butter", "Words practiced: 3 / 5", "2 to repeat"],
      ["Invented deck", "3 words"],
    ],
    "10 new words a day",
  ],
])("%s lists the decks in order with their progress, then the goal", async (...args) => {
  const [url, decks, goal] = args;
  save(STUDIED);
  await open(url);
  expect(deckTexts()).toEqual(decks);
  // No bar before the first card (D53).
  expect(barWidths()).toEqual(["60%", undefined]);
  const details = main().querySelector("details")!;
  expect(details.open).toBe(false);
  expect(details.querySelector("summary")!.textContent).toBe(goal);
  expect(main().lastElementChild!.contains(details)).toBe(true); // no note below it (D51)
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

test("a changed goal applies at once and survives a reload", async () => {
  save(STUDIED);
  await open();
  const user = userEvent.setup();
  await user.click(screen.getByText("10 new words a day"));
  const select = screen.getByRole<HTMLSelectElement>("combobox", {
    name: "Number of new words",
    description: "Cards to repeat come on top.",
  });
  expect(select.value).toBe("10");
  expect([...select.options].map(({ text }) => text)).toEqual(["5", "10", "20", "30"]);
  expect(screen.getByText("5 new words, 2 to repeat")).toBeDefined();

  await user.selectOptions(select, "5");
  expect(screen.getByText("5 new words a day")).toBeDefined();
  expect(screen.getByText("2 new words, 2 to repeat")).toBeDefined();
  expect(saved()).toEqual({ ...emptyProgress(), ...STUDIED, newCardLimit: 5 });

  await open("/tr/b1");
  expect(goalSelect().value).toBe("5");
  expect(screen.getByText("Her gün 5 yeni kelime")).toBeDefined();
});

test("there is no goal when no deck has a new card", async () => {
  const ids = DECKS.flatMap(({ cards }) => cards.map(({ id }) => id));
  const started = (some: string[]) =>
    Object.fromEntries(some.map((id) => [id, { box: 2 as const, due: "2026-03-13" }]));
  save({ cards: started(ids.slice(1)) });
  await open();
  expect(goalSelect()).toBeDefined();

  save({ cards: started(ids) });
  await open();
  expect(main().querySelector("details")).toBeNull();
  expect(barWidths()).toEqual(["100%", "100%"]);
});

test("progress from another tab shows up", async () => {
  await open();
  expect(deckTexts()[0]).toEqual(["Bread & butter", "5 words"]);
  expect(barWidths()).toEqual([undefined, undefined]);
  save(STUDIED);
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });
  expect(deckTexts()[0]).toContain("Words practiced: 3 / 5");
  expect(document.querySelector(".until-known")).toBeNull();
});

test("a notice appears when the goal cannot be saved", async () => {
  await open();
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("full");
  });
  fireEvent.change(goalSelect(), { target: { value: "5" } });
  expect(screen.getByText(/^Your progress cannot be saved/)).toBeDefined();
  expect(goalSelect().value).toBe("5");
});

const week = () =>
  within(screen.getByRole("list", { name: /^(This week|Bu hafta)$/ }))
    .getAllByRole("listitem")
    .map((day) => day.querySelector(".sr-only")!.textContent);
/** What is on screen, and what a screen reader reads instead. */
const streak = () => {
  const line = main().querySelector("p:has(svg)");
  return line && [...line.querySelectorAll("span")].map((span) => span.textContent);
};

test.each([
  [
    "/tr/b1",
    ["3 gün üst üste", "Üst üste 3 gün çalıştın"],
    ["Pazartesi, çalıştın", "Salı, bugün, çalıştın", "Çarşamba, boş", "Perşembe, boş", "Cuma, boş", "Cumartesi, boş", "Pazar, boş"],
    ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"],
  ],
  [
    "/en/b1",
    ["3 days in a row", "You practiced 3 days in a row"],
    ["Monday, practiced", "Tuesday, today, practiced", "Wednesday, no cards or lessons", "Thursday, no cards or lessons", "Friday, no cards or lessons", "Saturday, no cards or lessons", "Sunday, no cards or lessons"],
    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  ],
])("%s shows the streak and this week", async (url, streakTexts, days, names) => {
  save({ ...STUDIED, cardDay: { day: TODAY, newCards: 0, streak: 3 } });
  await open(url);
  expect(streak()).toEqual(streakTexts);
  expect(week()).toEqual(days);
  expect(
    [...main().querySelectorAll("ul:first-of-type li > [aria-hidden]:first-child")]
      .slice(0, 7)
      .map((name) => name.textContent),
  ).toEqual(names);
});

const signs = () =>
  [...main().querySelector("ul")!.querySelectorAll("li svg")].map((sign) =>
    sign.querySelector("path") ? "check" : sign.querySelector("circle") ? "dot" : "",
  );

test("the day names are right west of UTC too", async () => {
  vi.stubEnv("TZ", "America/Los_Angeles");
  vi.setSystemTime(new Date("2026-03-10T23:30"));
  await open();
  expect(week()[0]).toBe("Monday, no cards or lessons");
  expect(week()[1]).toBe("Tuesday, today");
  expect(main().querySelector("ul li [aria-hidden]")!.textContent).toBe("Mon");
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

test("done, today, and open have different signs, and a missed day looks open", async () => {
  save({ cardsByDay: { "2026-03-09": 4 }, cardDay: { day: "2026-03-09", newCards: 4, streak: 1 } });
  await open();
  expect(signs()).toEqual(["check", "dot", "", "", "", "", ""]);
  // Practiced today, in another tab.
  save({
    cardsByDay: { "2026-03-09": 4, [TODAY]: 1 },
    cardDay: { day: TODAY, newCards: 1, streak: 2 },
  });
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });
  expect(signs()).toEqual(["check", "check", "", "", "", "", ""]);
  goTo("2026-03-12T12:00");
  expect(signs()).toEqual(["check", "check", "", "dot", "", "", ""]);
  expect(week().slice(1, 4)).toEqual(["Tuesday, practiced", "Wednesday, no cards or lessons", "Thursday, today"]);
  expect(streak()).toBeNull();
});

test("the week changes on Monday, over a new month and a new year", async () => {
  vi.setSystemTime(new Date("2027-01-03T23:59"));
  save({
    // Practiced before a missed Friday, and since then for two days.
    cardsByDay: { "2026-12-29": 3, "2027-01-02": 2, "2027-01-03": 1 },
    cardDay: { day: "2027-01-03", newCards: 0, streak: 2 },
  });
  await open();
  expect(week()).toEqual([
    "Monday, no cards or lessons", "Tuesday, practiced", "Wednesday, no cards or lessons", "Thursday, no cards or lessons",
    "Friday, no cards or lessons", "Saturday, practiced", "Sunday, today, practiced",
  ]);
  expect(streak()![0]).toBe("2 days in a row");

  goTo("2027-01-04T00:00");
  expect(week()[0]).toBe("Monday, today");
  expect(week().slice(1).every((day) => day!.endsWith(", no cards or lessons"))).toBe(true);
  expect(streak()![0]).toBe("2 days in a row"); // until this day is over
  goTo("2027-01-05T00:00");
  expect(streak()).toBeNull();
});

test("at midnight, the cards of the new day show up in the open page", async () => {
  save(STUDIED);
  await open();
  expect(deckTexts()[0]).toContain("2 to repeat");
  goTo("2026-03-11T00:00");
  expect(deckTexts()[0]).toContain("3 to repeat");
  expect(screen.getByText("Today: 8 cards")).toBeDefined(); // 5 of them new
  expect(week()[2]).toBe("Wednesday, today");
});

test("a new user has an empty week, no streak, and no blame", async () => {
  await open();
  expect(week()).toEqual([
    "Monday, no cards or lessons", "Tuesday, today", "Wednesday, no cards or lessons", "Thursday, no cards or lessons",
    "Friday, no cards or lessons", "Saturday, no cards or lessons", "Sunday, no cards or lessons",
  ]);
  expect(streak()).toBeNull();
});

test("a streak of one day is singular", async () => {
  save(STUDIED);
  await open();
  expect(streak()).toEqual(["1 day", "You practiced on 1 day"]);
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
  expect(page.querySelector("select")!.disabled).toBe(true);
  expect(page.querySelector("select")!.selectedOptions[0].text).toBe("…");
  expect(page.querySelector("summary")!.textContent).toBe("… new words a day");
  expect(page.querySelectorAll("ul:first-of-type li:not(:has(h3)) svg")).toHaveLength(7);
  expect(deckTexts(page)[0]).toEqual(["Bread & butter", "5 words"]);
  // app.css hides this from users with saved progress.
  const hidden = page.querySelector(".until-known")!;
  expect(hidden.contains(deckItems(page)[0])).toBe(true);
  expect(hidden.querySelector("button")!.textContent).toBe("Start");
  expect(hidden.querySelector("[style]")).toBeNull(); // no empty bars
  expect(page.textContent).not.toMatch(/invented word|Monday|in a row/);
});
