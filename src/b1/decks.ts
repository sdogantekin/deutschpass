// All decks with their cards. Only the pages of a deck, the mixed deck, and the game may
// import this module, so that no other page loads the cards. The page German B1 needs
// only FACTS.decks (D67).

import type { DeckFile } from "./card";
import { DECK_FILES } from "./deck-files";

export const DECKS: DeckFile[] = [...DECK_FILES].sort(
  (a, b) => a.order - b.order,
);

export const ALL_CARDS = DECKS.flatMap(({ cards }) => cards);

export function findDeck(id: string | undefined): DeckFile | undefined {
  return DECKS.find((deck) => deck.id === id);
}
