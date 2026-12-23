import { expect, test } from "vitest";
import { deckStats } from "../../src/b1/stats";
import { createDeck } from "../fixtures/cards";

const TODAY = "2026-12-23";
const { cards } = createDeck("alltag", 1);

test("a deck without progress has only new cards", () => {
  expect(deckStats(cards, {}, TODAY)).toEqual({
    new: 30,
    learning: 0,
    known: 0,
    due: 0,
  });
});

test("counts the stages and the due cards of this deck only", () => {
  const saved = {
    "alltag-001": { box: 1, due: TODAY },
    "alltag-002": { box: 3, due: "2026-12-24" },
    "alltag-003": { box: 4, due: "2026-12-01" }, // known and due
    "alltag-004": { box: 5, due: "2027-01-22" },
    "alltag-005": { box: 5, due: "2026-12-24" },
    "alltag-099": { box: 1, due: TODAY }, // removed from the deck
    "wohnen-001": { box: 1, due: TODAY },
  } as const;
  expect(deckStats(cards, saved, TODAY)).toEqual({
    new: 25,
    learning: 2,
    known: 3,
    due: 2,
  });
});
