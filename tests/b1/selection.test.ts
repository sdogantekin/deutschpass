import { expect, test } from "vitest";
import { selectCards } from "../../src/b1/selection";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import { createDeck } from "../fixtures/cards";
import { seededRandom } from "../fixtures/random";

const TODAY = "2026-12-23";
const { cards } = createDeck("alltag", 1);
const id = (number: number) => cards[number - 1].id;
const ids = (from: number, to: number) =>
  cards.slice(from - 1, to).map((card) => card.id);

function select(progress: Partial<Progress>, seed = 1) {
  return selectCards(
    cards,
    { ...emptyProgress(), ...progress },
    TODAY,
    seededRandom(seed),
  );
}

test("without progress, there are only new cards, in file order", () => {
  expect(select({})).toEqual({ due: [], fresh: ids(1, 10) });
});

test("the longest overdue cards come first, and other cards stay out", () => {
  const selected = select({
    cards: {
      [id(1)]: { box: 1, due: TODAY },
      [id(2)]: { box: 5, due: "2026-12-24" }, // not due yet
      [id(3)]: { box: 2, due: "2025-12-31" },
      [id(4)]: { box: 5, due: "2026-12-22" },
      "wohnen-001": { box: 1, due: "2026-12-01" }, // another deck
    },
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
  const { due } = select({ cards: saved });
  expect(due).not.toEqual([...ids(11, 20), ...ids(1, 10)]);
  expect(due.slice(0, 10).sort()).toEqual(ids(11, 20));
  expect(due.slice(10).sort()).toEqual(ids(1, 10));
  expect(select({ cards: saved }, 2).due).not.toEqual(due);
});

test("due cards have no limit and do not use up the new cards", () => {
  const saved: Progress["cards"] = Object.fromEntries(
    ids(1, 25).map((cardId) => [cardId, { box: 1, due: TODAY }]),
  );
  const selected = select({ cards: saved, newCardLimit: 5 });
  expect(selected.due).toHaveLength(25);
  expect(selected.fresh).toEqual(ids(26, 30));
});

test("only the new cards left for today are taken", () => {
  const cardDay = { day: TODAY, newCards: 7, streak: 1 };
  expect(select({ cardDay }).fresh).toEqual(ids(1, 3));
  expect(select({ cardDay, newCardLimit: 5 }).fresh).toEqual([]);
  expect(select({ cardDay, newCardLimit: 20 }).fresh).toEqual(ids(1, 13));
  const yesterday = { ...cardDay, day: "2026-12-22" };
  expect(select({ cardDay: yesterday }).fresh).toEqual(ids(1, 10));
});
