import { act, cleanup, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import { createDeck } from "../fixtures/cards";

const DECKS = [createDeck("eins", 1, 5), createDeck("zwei", 2, 3)];
DECKS[0].title = { tr: "Birinci deste", en: "Bread & butter", de: "Eins" };

vi.mock("../../src/b1/decks", () => ({
  DECKS,
  ALL_CARDS: DECKS.flatMap(({ cards }) => cards),
}));

const KEY = "deutschpass.progress";
const TODAY = "2026-03-10";

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(`${TODAY}T12:00`) });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** Opens the page with a new copy of the app, like a real page load. */
async function open(url: string) {
  cleanup();
  vi.resetModules();
  const { openApp } = await import("../app");
  return openApp(url);
}

const save = (progress: Partial<Progress>) =>
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
const saved = (): Progress => JSON.parse(localStorage.getItem(KEY)!);
const goalSelect = () => screen.getByRole<HTMLSelectElement>("combobox");

/** The texts of each deck, in the order of the page. */
const deckTexts = () =>
  within(screen.getByRole("main"))
    .getAllByRole("listitem")
    .map((item) =>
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
    "/tr/b1/cards",
    [
      ["Birinci deste", "Çalıştığın kart: 3 / 5", "Bugün tekrar edilecek: 2"],
      ["Uydurma deste", "Çalıştığın kart: 0 / 3", "Bugün tekrar edilecek: 0"],
    ],
    "Bugünkü hedef: 3 / 10 yeni kart",
    /çeviriler resmî olmayan taslaklardır/,
  ],
  [
    "/en/b1/cards",
    [
      ["Bread & butter", "Cards practiced: 3 / 5", "To repeat today: 2"],
      ["Invented deck", "Cards practiced: 0 / 3", "To repeat today: 0"],
    ],
    "Today's goal: 3 / 10 new cards",
    /translations on the cards are unofficial drafts/,
  ],
])("%s lists the decks in order with their progress", async (...args) => {
  const [url, decks, goal, draft] = args;
  save(STUDIED);
  await open(url);

  expect(deckTexts()).toEqual(decks);
  expect(screen.getByText(goal)).toBeDefined();
  expect(screen.getByText(draft)).toBeDefined();
});

test("the draft note stays until every card is reviewed", async () => {
  const cards = DECKS.flatMap((deck) => deck.cards);
  const note = /unofficial drafts/;
  try {
    for (const card of cards.slice(1)) card.status = "reviewed";
    await open("/en/b1/cards");
    expect(screen.getByText(note)).toBeDefined();

    cards[0].status = "reviewed";
    await open("/en/b1/cards");
    expect(screen.queryByText(note)).toBeNull();
  } finally {
    for (const card of cards) card.status = "draft";
  }
});

test("each deck is one link, named by its title", async () => {
  await open("/en/b1/cards");
  const [first, second] = screen.getAllByRole("listitem");
  const link = within(first).getByRole("link", { name: "Bread & butter" });
  expect(link.getAttribute("href")).toBe("/en/b1/cards/eins");
  expect(within(second).getByRole("link").getAttribute("href")).toBe(
    "/en/b1/cards/zwei",
  );
});

test("a changed goal applies at once and survives a reload", async () => {
  save(STUDIED);
  await open("/en/b1/cards");
  const select = screen.getByRole<HTMLSelectElement>("combobox", {
    name: "Change the goal",
    description: /^This goal is for all decks together.* after you reach it\.$/,
  });
  expect(select.value).toBe("10");
  expect([...select.options].map(({ text }) => text)).toEqual([
    "5",
    "10",
    "20",
    "30",
  ]);

  await userEvent.selectOptions(select, "20");
  expect(
    screen.getByText("Today's goal: 3 / 20 new cards").getAttribute("role"),
  ).toBe("status");
  expect(saved()).toEqual({ ...emptyProgress(), ...STUDIED, newCardLimit: 20 });

  await open("/tr/b1/cards");
  expect(goalSelect().value).toBe("20");
  expect(screen.getByText("Bugünkü hedef: 3 / 20 yeni kart")).toBeDefined();
});

const bar = () =>
  document.querySelector<HTMLElement>("main [aria-hidden] > [style]")!;

test.each([
  [0, "0%"],
  [3, "30%"],
  [10, "100%"],
  [23, "100%"],
])("with %i new cards, the text has the real number and the bar is %s full", async (newCards, width) => {
  save({ ...STUDIED, cardDay: { day: TODAY, newCards, streak: 1 } });
  await open("/en/b1/cards");
  expect(screen.getByText(`Today's goal: ${newCards} / 10 new cards`)).toBeDefined();
  expect(bar().style.width).toBe(width);
});

test.each([
  ["/tr/b1/cards", /^Bütün kartlara başladın\./],
  ["/en/b1/cards", /^You have started all cards\./],
])("%s has no goal when no deck has a new card", async (url, text) => {
  const ids = DECKS.flatMap(({ cards }) => cards.map(({ id }) => id));
  const started = (some: string[]) =>
    Object.fromEntries(some.map((id) => [id, { box: 2 as const, due: "2026-03-13" }]));
  save({ cards: started(ids.slice(1)) });
  await open(url);
  expect(goalSelect()).toBeDefined();
  expect(screen.queryByText(text)).toBeNull();

  save({ cards: started(ids) });
  await open(url);
  expect(screen.getByText(text)).toBeDefined();
  expect(screen.queryByRole("combobox")).toBeNull();
  expect(screen.queryByText(/goal|hedef/i)).toBeNull();
});

test("on the next day the goal starts again and more cards are due", async () => {
  save(STUDIED);
  vi.setSystemTime(new Date("2026-03-11T00:00"));
  await open("/en/b1/cards");
  expect(screen.getByText("Today's goal: 0 / 10 new cards")).toBeDefined();
  expect(deckTexts()[0]).toContain("To repeat today: 3");
});

test("progress from another tab shows up", async () => {
  await open("/en/b1/cards");
  expect(deckTexts()[0]).toContain("Cards practiced: 0 / 5");
  save(STUDIED);
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });
  expect(deckTexts()[0]).toContain("Cards practiced: 3 / 5");
});

test("a notice appears when the goal cannot be saved", async () => {
  await open("/en/b1/cards");
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("full");
  });
  await userEvent.selectOptions(goalSelect(), "5");
  expect(screen.getByText(/^Your progress cannot be saved/)).toBeDefined();
  expect(goalSelect().value).toBe("5");
});

test("the prerendered page has titles and totals, but nothing from storage", async () => {
  save(STUDIED);
  const read = vi.spyOn(Storage.prototype, "getItem");
  vi.resetModules();
  const { default: B1Cards } = await import("../../src/routes/b1-cards");
  const page = document.createElement("div");
  page.innerHTML = renderToString(
    <MemoryRouter initialEntries={["/en/b1/cards/"]}>
      <B1Cards />
    </MemoryRouter>,
  );

  expect(read).not.toHaveBeenCalled();
  expect(page.querySelector("select")!.disabled).toBe(true);
  expect(page.querySelector("select")!.selectedOptions[0].text).toBe("…");
  expect(page.textContent).toContain("Today's goal: … / … new cards");
  expect(
    [...page.querySelector("li")!.querySelectorAll("h3, p")].map(
      (element) => element.textContent,
    ),
  ).toEqual([
    "Bread & butter",
    "Cards practiced: … / 5",
    "To repeat today: …",
  ]);
  expect(page.textContent).not.toContain("invented word");
});
