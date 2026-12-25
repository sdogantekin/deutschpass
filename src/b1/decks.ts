// The only module that imports from content/b1/decks. Only the pages of a deck, the
// mixed deck, and the game may import it, so that no other page loads the cards. The
// page German B1 needs only FACTS.decks (D67).

import type { DeckFile } from "./card";

const files = import.meta.glob<DeckFile>("../../content/b1/decks/*.json", {
  eager: true,
  import: "default",
});

export const DECKS: DeckFile[] = Object.values(files).sort(
  (a, b) => a.order - b.order,
);

export const ALL_CARDS = DECKS.flatMap(({ cards }) => cards);

export function findDeck(id: string | undefined): DeckFile | undefined {
  return DECKS.find((deck) => deck.id === id);
}
