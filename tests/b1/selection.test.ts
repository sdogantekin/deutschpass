import { expect, test } from "vitest";
import { cardsForToday, isDayDone, MAX_DUE, mixDecks, selectCards, todayBar } from "../../src/b1/selection";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import { createDeck } from "../fixtures/cards";
import { seededRandom } from "../fixtures/random";

const TODAY = "2026-12-23";
const { cards } = createDeck("alltag", 1);
const id = (number: number) => cards[number - 1].id;
const ids = (from: number, to: number) =>
  cards.slice(from - 1, to).map((card) => card.id);

function select(saved: Progress["cards"], newCount = 10, seed = 1) {
  return selectCards(cards, saved, newCount, TODAY, seededRandom(seed));
}

const offer = (progress: Partial<Progress>, ofCards = cards) =>
  cardsForToday(ofCards, { ...emptyProgress(), ...progress }, TODAY);

test("without progress, there are only new cards, in file order", () => {
  expect(select({})).toEqual({ due: [], fresh: ids(1, 10) });
});

test("the longest overdue cards come first, and other cards stay out", () => {
  const selected = select({
    [id(1)]: { box: 1, due: TODAY },
    [id(2)]: { box: 5, due: "2026-12-24" }, // not due yet
    [id(3)]: { box: 2, due: "2025-12-31" },
    [id(4)]: { box: 5, due: "2026-12-22" },
    "wohnen-001": { box: 1, due: "2026-12-01" }, // another deck
  });
  expect(selected).toEqual({
    due: [id(3), id(4), id(1)],
    fresh: ids(5, 14),
  });
});

test("cards due on the same day are shuffled, but stay behind older ones", () => {
  const saved: Progress["cards"] = Object.fromEntries(
    ids(1, 20).map((cardId, index) => [
      cardId,
      { box: 1, due: index < 10 ? TODAY : "2026-12-20" },
    ]),
  );
  const { due } = select(saved);
  expect(due).not.toEqual([...ids(11, 20), ...ids(1, 10)]);
  expect(due.slice(0, 10).sort()).toEqual(ids(11, 20));
  expect(due.slice(10).sort()).toEqual(ids(1, 10));
  expect(select(saved, 10, 2).due).not.toEqual(due);
});

test("due cards are all taken and do not use up the new cards", () => {
  const saved: Progress["cards"] = Object.fromEntries(
    ids(1, 25).map((cardId) => [cardId, { box: 1, due: TODAY }]),
  );
  const selected = select(saved, 5);
  expect(selected.due).toHaveLength(25);
  expect(selected.fresh).toEqual(ids(26, 30));
});

test("as many new cards are taken as asked for, or all that are left", () => {
  expect(select({}, 0).fresh).toEqual([]);
  expect(select({}, 3).fresh).toEqual(ids(1, 3));
  expect(select({}, 30).fresh).toEqual(ids(1, 30));
  const saved: Progress["cards"] = Object.fromEntries(
    ids(1, 26).map((cardId) => [cardId, { box: 2, due: "2026-12-26" }]),
  );
  expect(select(saved)).toEqual({ due: [], fresh: ids(27, 30) });
});

test("today offers the new cards left for the goal, but knows all others", () => {
  const cardDay = { day: TODAY, newCards: 7, streak: 1 };
  expect(offer({})).toEqual({ due: 0, fresh: 10, unseen: 30 });
  expect(offer({ cardDay })).toEqual({ due: 0, fresh: 3, unseen: 30 });
  const yesterday = { ...cardDay, day: "2026-12-22" };
  expect(offer({ cardDay: yesterday }).fresh).toBe(10);
});

test("today counts the due cards, and never more new cards than there are", () => {
  const saved: Progress["cards"] = {
    [id(1)]: { box: 1, due: TODAY },
    [id(2)]: { box: 5, due: "2026-12-24" },
    "wohnen-001": { box: 1, due: TODAY }, // another deck
  };
  expect(offer({ cards: saved }, cards.slice(0, 6))).toEqual({
    due: 1,
    fresh: 4,
    unseen: 4,
  });
  expect(offer({ cards: saved }, cards.slice(0, 2))).toEqual({
    due: 1,
    fresh: 0,
    unseen: 0,
  });
});

const rated = (newCards: number, day = TODAY) => ({ day, newCards, streak: 1 });

test.each([
  // new cards left in all decks, the day, is a card due, is the day done
  [10, null, false, false],
  [10, rated(9), false, false],
  [10, rated(10), false, true],
  [10, rated(10), true, false],
  [10, rated(10, "2026-12-22"), false, false],
  [4, null, false, false],
  [0, rated(4), false, true], // the last 4 were rated today
  [0, rated(4), true, false],
  [0, null, false, true],
  [0, null, true, false],
])("the day is done when nothing is left (D67): %i new, %j, due: %s", (left, cardDay, hasDue, isDone) => {
  const saved: Progress["cards"] = Object.fromEntries(
    ids(1, cards.length - left).map((cardId) => [cardId, { box: 3, due: "2026-12-30" }]),
  );
  if (hasDue) saved[id(1)] = { box: 1, due: TODAY };
  expect(isDayDone(cards, { cards: saved, cardDay }, TODAY)).toBe(isDone);
});

test("the bar of today has what is done and what is left", () => {
  const progress = {
    ...emptyProgress(),
    cards: { [id(1)]: { box: 1 as const, due: TODAY }, [id(2)]: { box: 5 as const, due: "2026-12-24" } },
    cardDay: { day: TODAY, newCards: 6, streak: 1 },
    cardsByDay: { "2026-12-22": 30, [TODAY]: 9 },
  };
  expect(todayBar(cards, progress, TODAY)).toEqual({ done: 9, total: 14 });
  // Only ids are needed (D46), and only for the cards that are left.
  expect(todayBar([{ id: id(1) }], progress, TODAY)).toEqual({ done: 9, total: 10 });
  expect(todayBar(cards, progress, "2026-12-24")).toEqual({ done: 0, total: 12 });
  expect(todayBar([], emptyProgress(), TODAY)).toEqual({ done: 0, total: 0 });
});

test("a session has at most 40 due cards, the ones that waited longest", () => {
  const { cards: many } = createDeck("viele", 1, 50);
  const saved: Progress["cards"] = Object.fromEntries(
    many.map((card, index) => [
      card.id,
      { box: 1, due: index < 25 ? TODAY : index < 45 ? "2026-12-01" : "2026-11-30" },
    ]),
  );
  const { due } = selectCards(many, saved, 10, TODAY, seededRandom(1));
  expect(MAX_DUE).toBe(40);
  expect(new Set(due).size).toBe(40);
  const idsOf = (from: number, to: number) => many.slice(from, to).map((card) => card.id);
  expect(due.slice(0, 5).sort()).toEqual(idsOf(45, 50));
  expect(due.slice(5, 25).sort()).toEqual(idsOf(25, 45));
  // Which of the others come today is by chance.
  expect(due.slice(25).sort()).not.toEqual(idsOf(0, 15));
  // The page shows how many there really are.
  expect(cardsForToday(many, { ...emptyProgress(), cards: saved }, TODAY).due).toBe(50);
});

const DECKS = [createDeck("eins", 1, 4), createDeck("zwei", 2, 2), createDeck("drei", 3, 3)];
const mixed = (saved: Progress["cards"], decks = DECKS) =>
  mixDecks(decks, saved).map((card) => card.id);
const started = (...cardIds: string[]): Progress["cards"] =>
  Object.fromEntries(cardIds.map((cardId) => [cardId, { box: 2, due: TODAY }]));

test("the decks take turns with their new cards, in file order", () => {
  const all = [
    "eins-001", "zwei-001", "drei-001",
    "eins-002", "zwei-002", "drei-002",
    "eins-003", "drei-003",
    "eins-004",
  ];
  expect(mixed({})).toEqual(all);
  // By the order of the decks, not of the list.
  expect(mixed({}, [...DECKS].reverse())).toEqual(all);
});

test("the deck with the fewest started cards comes first, started cards last", () => {
  expect(mixed(started("eins-002", "eins-001", "zwei-001"))).toEqual([
    "drei-001", "zwei-002", "eins-003",
    "drei-002", "eins-004",
    "drei-003",
    "eins-001", "eins-002", "zwei-001",
  ]);
});

test("with a small number of new cards, every deck gets its turn in the end", () => {
  let saved: Progress["cards"] = {};
  const days = [1, 2, 3].map(() => {
    const { fresh } = selectCards(mixDecks(DECKS, saved), saved, 2, TODAY, seededRandom(1));
    saved = { ...saved, ...started(...fresh) };
    return fresh;
  });
  expect(days).toEqual([
    ["eins-001", "zwei-001"],
    ["drei-001", "eins-002"],
    ["zwei-002", "drei-002"],
  ]);
});

test("the due cards of all decks are sorted together", () => {
  const saved: Progress["cards"] = {
    "eins-001": { box: 1, due: TODAY },
    "zwei-002": { box: 1, due: "2026-12-01" },
    "drei-001": { box: 1, due: "2026-12-20" },
    "drei-002": { box: 1, due: "2026-12-24" },
  };
  expect(selectCards(mixDecks(DECKS, saved), saved, 0, TODAY, seededRandom(1))).toEqual({
    due: ["zwei-002", "drei-001", "eins-001"],
    fresh: [],
  });
});
