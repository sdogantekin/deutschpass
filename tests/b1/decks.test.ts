import { readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { ALL_CARDS, DECKS, findDeck } from "../../src/b1/decks";

// The real decks, but nothing about their content: a new deck file must appear
// without a change here or in src/.
test("every deck file is there, sorted by order", () => {
  const files = readdirSync("content/b1/decks").filter((name) =>
    name.endsWith(".json"),
  );
  expect(DECKS.map(({ id }) => `${id}.json`).sort()).toEqual(files.sort());

  const orders = DECKS.map(({ order }) => order);
  expect(orders).toEqual([...orders].sort((a, b) => a - b));
});

test("all cards of all decks are there once", () => {
  const counts = DECKS.map(({ cards }) => cards.length);
  expect(new Set(ALL_CARDS).size).toBe(counts.reduce((a, b) => a + b));
  expect(ALL_CARDS).toHaveLength(new Set(ALL_CARDS).size);
});

test("a deck is found only by its exact id", () => {
  const [deck] = DECKS;
  expect(findDeck(deck.id)).toBe(deck);
  expect(findDeck(deck.id.toUpperCase())).toBeUndefined();
  expect(findDeck("no-such-deck")).toBeUndefined();
  expect(findDeck(undefined)).toBeUndefined();
});
