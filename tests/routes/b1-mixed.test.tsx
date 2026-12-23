import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { DeckFile } from "../../src/b1/card";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import { createDeck } from "../fixtures/cards";

const { decks } = vi.hoisted(() => ({
  decks: [] as import("../../src/b1/card").DeckFile[],
}));

vi.mock("../../src/analytics");
vi.mock("../../src/b1/decks", () => ({
  DECKS: decks,
  get ALL_CARDS() {
    return decks.flatMap(({ cards }) => cards);
  },
  findDeck: (id: string) => decks.find((deck) => deck.id === id),
}));

const KEY = "deutschpass.progress";
const TODAY = "2026-03-10";
const LIST = "/en/b1/cards";
const MIXED = "/en/b1/mixed";

let track: typeof import("../../src/analytics").track;
let user: UserEvent;

const deck = (id: string, order: number, size: number, tr: string, en: string): DeckFile => ({
  ...createDeck(id, order, size),
  title: { tr, en, de: id },
});

beforeEach(() => {
  localStorage.clear();
  decks.splice(
    0,
    decks.length,
    deck("eins", 1, 3, "Ekmek", "Bread"),
    deck("zwei", 2, 2, "Süt", "Milk"),
  );
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(`${TODAY}T12:00`) });
  user = userEvent.setup();
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.doUnmock("../../src/b1/selection");
});

/** Opens the page with a new copy of the app, like a real page load. */
async function open(url: string) {
  cleanup();
  vi.resetModules();
  ({ track } = await import("../../src/analytics"));
  vi.mocked(track).mockClear();
  const { openApp } = await import("../app");
  return openApp(url);
}

const save = (progress: Partial<Progress>) =>
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
const saved = (): Progress => JSON.parse(localStorage.getItem(KEY)!);
const heading = () => screen.getAllByRole("heading", { level: 2 })[0];
const wait = (ms = 1000) => vi.setSystemTime(Date.now() + ms);
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const press = async (name: string | RegExp) => {
  wait();
  await user.click(button(name));
};
const events = () => vi.mocked(track).mock.calls;
const START = "flashcard_session_started";
const otherTabSaves = (progress: Partial<Progress>) =>
  act(() => {
    save(progress);
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });
const goToTime = (time: string) => {
  vi.setSystemTime(new Date(time));
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
};
/** The texts of the box, without the heading. */
const box = () =>
  [...heading().parentElement!.querySelectorAll("p, button")].map(
    ({ textContent }) => textContent,
  );
const later = (...ids: string[]): Progress["cards"] =>
  Object.fromEntries(ids.map((id) => [id, { box: 2, due: "2026-03-13" }]));
const ALL = ["eins-001", "eins-002", "eins-003", "zwei-001", "zwei-002"];
const GOAL_REACHED = { day: TODAY, newCards: 10, streak: 1 };

test.each([
  ["/tr/b1/cards", "Bugünün kartları", ["1 tekrar, 3 yeni kart", "Bütün destelerden karışık", "Karışık çalış"], "Ya da bir deste seç"],
  ["/en/b1/cards", "Today's cards", ["1 to repeat, 3 new cards", "Mixed from all decks", "Start mixed practice"], "Or choose a deck"],
])("%s starts with the cards of today from all decks", async (url, title, texts, choose) => {
  save({ cards: { ...later("eins-001"), "zwei-001": { box: 1, due: TODAY } } });
  await open(url);
  expect(heading().textContent).toBe(title);
  expect(box()).toEqual(texts);
  expect(
    screen.getAllByRole("heading", { level: 2 }).map((h2) => h2.textContent),
  ).toEqual([title, choose]);
  expect(track).not.toHaveBeenCalled();
});

test.each<[string, Partial<Progress>, string[]]>([
  ["first visit", {}, ["5 new cards", "Mixed from all decks", "Start mixed practice"]],
  [
    "one new card left",
    { cards: later(...ALL.slice(1)) },
    ["1 new card", "Mixed from all decks", "Start mixed practice"],
  ],
  [
    "only due cards",
    { cards: { "eins-001": { box: 1, due: TODAY } }, cardDay: GOAL_REACHED },
    ["1 to repeat", "Mixed from all decks", "Start mixed practice"],
  ],
  [
    "goal reached",
    { cards: later("eins-001"), cardDay: GOAL_REACHED },
    [
      "You have reached today's goal!",
      "Mixed from all decks",
      "Practice 4 more new cards",
      "You can keep going. The more new cards you practice, the more cards you will repeat on later days.",
    ],
  ],
  [
    "all cards started, nothing due",
    { cards: later(...ALL) },
    ["You have no cards to repeat today."],
  ],
])("the box, %s", async (_, progress, texts) => {
  save(progress);
  await open(LIST);
  expect(box()).toEqual(texts);
});

test("one press starts the session, and the events name the deck of each card", async () => {
  save({ cards: { "zwei-001": { box: 1, due: TODAY } }, newCardLimit: 5 });
  const router = await open(LIST);
  await press("Start mixed practice");
  expect(router.state.location.pathname).toBe(MIXED);
  expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
  expect(events()).toEqual([
    [START, { deck_id: "mixed", due_count: 1, new_count: 4, beyond_goal: false }],
  ]);

  // The due card first, then the deck with fewer started cards.
  const order = ["zwei-001", "eins-001", "zwei-002", "eins-002", "eins-003"];
  for (const id of order) {
    const title = id.startsWith("eins") ? "Bread" : "Milk";
    expect(heading().textContent).toMatch(new RegExp(`^Noun ${title} das Wort ${id}`));
    const sent = events().length;
    await user.keyboard(" 3");
    expect(events()[sent]).toEqual([
      "flashcard_rated",
      { deck_id: id.slice(0, 4), rating: "good", is_new: id !== "zwei-001" },
    ]);
  }
  expect(events().at(-1)).toEqual([
    "flashcard_session_completed",
    { deck_id: "mixed", cards_reviewed: 5, duration_sec: expect.any(Number), next_step: "tomorrow" },
  ]);
  expect(Object.keys(saved().cards).sort()).toEqual([...ALL].sort());
  expect(saved().cardDay!.newCards).toBe(4);

  expect(heading().textContent).toBe("Session finished");
  expect(screen.getByText("Mixed practice: 5 cards")).toBeDefined();
  expect(screen.getByText("Cards practiced in all decks: 5 / 5")).toBeDefined();
  wait();
  await user.click(screen.getByRole("link", { name: "See all decks" }));
  expect(router.state.location.pathname).toBe(LIST);
  expect(box()).toEqual(["You have no cards to repeat today."]);
});

test("the box offers extra cards after the goal, also after a finished session", async () => {
  decks[0] = deck("eins", 1, 20, "Ekmek", "Bread");
  save({ cardDay: GOAL_REACHED });
  const router = await open(LIST);
  for (const count of [10, 10, 2]) {
    const sent = events().length;
    await press(`Practice ${count} more new cards`);
    expect(events().slice(sent)).toEqual([
      [START, { deck_id: "mixed", due_count: 0, new_count: count, beyond_goal: true }],
    ]);
    expect(screen.getByText(`Cards finished: 0 of ${count}.`)).toBeDefined();
    await user.keyboard(" 3".repeat(count));
    expect(heading().textContent).toBe("Session finished");
    await act(() => router.navigate(LIST));
  }
  expect(saved().cardDay!.newCards).toBe(32);
});

test("/b1/mixed never starts by itself, and has the same start as a deck", async () => {
  save({ cards: { "zwei-001": { box: 1, due: TODAY } } });
  await open(MIXED);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Mixed practice");
  expect(heading().textContent).toBe("How it works");
  for (const text of [
    "The cards come from all decks: first the ones to repeat, then new ones.",
    "Cards: 5", "New: 4", "Learning: 1", "Known: 0", "To repeat today: 1",
    "To repeat: 1. New: 4.",
  ]) {
    expect(screen.getByText(text)).toBeDefined();
  }
  expect(track).not.toHaveBeenCalled();
  await press("Start");
  expect(events()).toEqual([
    [START, { deck_id: "mixed", due_count: 1, new_count: 4, beyond_goal: false }],
  ]);
  expect(document.activeElement).toBe(heading());
});

test("a start on /b1/mixed also takes its new cards from different decks", async () => {
  await open(MIXED);
  await press("Start");
  expect(heading().textContent).toContain("eins-001");
  await user.keyboard(" 3");
  expect(heading().textContent).toContain("zwei-001");
});

test("a press on the button stays on the list if no cards are left by then", async () => {
  vi.doMock("../../src/b1/selection", async (original) => ({
    ...(await original<object>()),
    selectCards: () => ({ due: [], fresh: [] }),
  }));
  const router = await open(LIST);
  await press("Start mixed practice");
  expect(router.state.location.pathname).toBe(LIST);
  expect(track).not.toHaveBeenCalled();
});

test("/b1/mixed with the goal reached, and with nothing left", async () => {
  save({ cardDay: GOAL_REACHED });
  await open(MIXED);
  expect(heading().textContent).toBe("You have reached today's goal!");
  expect(button("Practice 5 more new cards")).toBeDefined();

  otherTabSaves({ cards: later(...ALL), cardDay: GOAL_REACHED });
  expect(heading().textContent).toBe("Done for today");
  expect(screen.getByText(/^You have started all cards\./)).toBeDefined();
  expect(screen.queryByText(/in this deck/)).toBeNull();
  expect(within(screen.getByRole("main")).queryByRole("button")).toBeNull();
});

test("a running session goes on from the box, without a new event", async () => {
  const router = await open(LIST);
  await press("Start mixed practice");
  await user.keyboard(" 3 ");
  await act(() => router.navigate(LIST));
  expect(box()).toEqual([
    "Cards finished: 1 of 5.",
    "Mixed from all decks",
    "Continue where you left off",
  ]);
  const sent = events().length;
  await press("Continue where you left off");
  expect(events()).toHaveLength(sent);
  expect(heading().textContent).toContain("zwei-001");
  expect(screen.getByRole("heading", { level: 3 })).toBeDefined(); // still flipped
});

test("a deck session replaces the mixed one, and the other way round", async () => {
  const router = await open(LIST);
  await press("Start mixed practice");
  await act(() => router.navigate("/en/b1/cards/zwei"));
  expect(heading().textContent).toBe("How it works");
  await press("Start");
  expect(heading().textContent).toMatch(/^Noun das Wort zwei-001/); // no deck title

  await act(() => router.navigate(LIST));
  expect(button("Start mixed practice")).toBeDefined();
  await press("Start mixed practice");
  await act(() => router.navigate("/en/b1/cards/zwei"));
  expect(heading().textContent).toBe("How it works");
  expect(events().map(([, properties]) => (properties as { deck_id: string }).deck_id)).toEqual([
    "mixed", "zwei", "mixed",
  ]);
});

test("a reload ends the session, but the ratings are saved", async () => {
  await open(LIST);
  await press("Start mixed practice");
  await user.keyboard(" 3 3");
  await open(MIXED);
  expect(screen.getByText("To repeat: 0. New: 3.")).toBeDefined();
  expect(Object.keys(saved().cards)).toEqual(["eins-001", "zwei-001"]);
  expect(track).not.toHaveBeenCalled();
});

test("a language switch keeps the session and changes the deck title", async () => {
  const router = await open(LIST);
  await press("Start mixed practice");
  await user.keyboard(" 3 ");
  wait();
  await user.click(screen.getByRole("link", { name: "Türkçe" }));
  expect(router.state.location.pathname).toBe("/tr/b1/mixed");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Karışık çalışma");
  expect(screen.getByText("Tamamlanan kart: 1 / 5.")).toBeDefined();
  expect(heading().textContent).toMatch(/^İsim Süt das Wort zwei-001/);
  expect(screen.getByRole("heading", { level: 3 })).toBeDefined();
});

test("the cards stay after midnight, and each rating counts for its day", async () => {
  await open(LIST);
  await press("Start mixed practice");
  await user.keyboard(" 3");
  goToTime("2026-03-11T00:01");
  expect(screen.getByText("Cards finished: 1 of 5.")).toBeDefined();
  await user.keyboard(" 3");
  expect(saved().cards).toEqual({
    "eins-001": { box: 2, due: "2026-03-13" },
    "zwei-001": { box: 2, due: "2026-03-14" },
  });
  expect(saved().cardDay).toEqual({ day: "2026-03-11", newCards: 1, streak: 2 });
});

test("a card that another tab has rated counts once", async () => {
  await open(LIST);
  await press("Start mixed practice");
  otherTabSaves({
    cards: later("eins-001"),
    cardDay: { day: TODAY, newCards: 1, streak: 1 },
  });
  expect(heading().textContent).toContain("eins-001");
  await user.keyboard(" 4");
  expect(saved().cards).toEqual(later("eins-001"));
  expect(saved().cardDay!.newCards).toBe(1);
});

test("when another tab takes the last cards, the button goes away", async () => {
  await open(LIST);
  expect(button("Start mixed practice")).toBeDefined();
  otherTabSaves({ cards: later(...ALL) });
  expect(box()).toEqual(["You have no cards to repeat today."]);
});

test("more than 40 due cards: the real number, a note, and a session of 40", async () => {
  decks[0] = deck("eins", 1, 45, "Ekmek", "Bread");
  save({
    cards: Object.fromEntries(
      decks[0].cards.map(({ id }) => [id, { box: 1, due: TODAY }]),
    ),
  });
  const note = "One session has up to 40 cards to repeat.";
  const router = await open(LIST);
  expect(box().slice(0, 2)).toEqual(["45 to repeat, 2 new cards", note]);
  await act(() => router.navigate(MIXED));
  expect(screen.getByText(note)).toBeDefined();
  expect(screen.getByText("To repeat: 45. New: 2.")).toBeDefined();
  await press("Start");
  expect(events()).toEqual([
    [START, { deck_id: "mixed", due_count: 40, new_count: 2, beyond_goal: false }],
  ]);
  expect(screen.getByText("Cards finished: 0 of 42.")).toBeDefined();

  save({
    cards: Object.fromEntries(
      decks[0].cards.slice(0, 40).map(({ id }) => [id, { box: 1, due: TODAY }]),
    ),
  });
  await open(LIST);
  expect(screen.queryByText(note)).toBeNull();
});

test.each([1, 2])("a double tap on the button (detail %i) only starts the session", async (detail) => {
  await open(LIST);
  wait();
  fireEvent.click(button("Start mixed practice"), { detail: 1 });
  const flip = await screen.findByRole("button", { name: "Show answer" });
  wait(150);
  fireEvent.click(flip, { detail });
  expect(screen.queryByRole("heading", { level: 3 })).toBeNull();
  expect(events()).toHaveLength(1);
  wait(400);
  fireEvent.click(flip, { detail: 1 });
  expect(screen.getByRole("heading", { level: 3 })).toBeDefined();
});

test.each([
  ["b1-cards", LIST, ["Today's cards", "…", "Start mixed practice"]],
  ["b1-mixed", MIXED, ["Mixed practice", "The cards come from all decks", "To repeat today: …"]],
])("the prerendered page %s has texts, but nothing from storage", async (file, url, texts) => {
  save({ cards: { "eins-001": { box: 1, due: TODAY } } });
  const read = vi.spyOn(Storage.prototype, "getItem");
  vi.resetModules();
  const { default: Page } = (await import(`../../src/routes/${file}.tsx`)) as {
    default: () => React.ReactNode;
  };
  const page = document.createElement("div");
  page.innerHTML = renderToString(
    <RouterProvider
      router={createMemoryRouter([{ path: url, Component: Page }], {
        initialEntries: [url],
      })}
    />,
  );
  expect(read).not.toHaveBeenCalledWith(KEY); // the router reads its own key
  for (const text of texts) expect(page.textContent).toContain(text);
  expect([...page.querySelectorAll("button")].every((one) => one.disabled)).toBe(true);
  expect(page.textContent).not.toMatch(/1 to repeat|invented word/);
});

test("an unknown page below /b1/mixed is not found", async () => {
  await open("/en/b1/mixed/eins");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Page not found");
});
