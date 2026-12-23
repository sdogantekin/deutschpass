import { readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { DECKS, findDeck } from "../../src/b1/decks";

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

test("a deck is found only by its exact id", () => {
  const [deck] = DECKS;
  expect(findDeck(deck.id)).toBe(deck);
  expect(findDeck(deck.id.toUpperCase())).toBeUndefined();
  expect(findDeck("no-such-deck")).toBeUndefined();
  expect(findDeck(undefined)).toBeUndefined();
});
