import { expect, test } from "vitest";
import { cardsForToday, selectCards } from "../../src/b1/selection";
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
  expect(offer({ cardDay, newCardLimit: 5 }).fresh).toBe(0);
  expect(offer({ cardDay, newCardLimit: 20 }).fresh).toBe(13);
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
