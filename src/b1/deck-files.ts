// The only module that imports from content/b1/decks. Use it through decks.ts (D67).

import type { DeckFile } from "./card";

export const DECK_FILES: DeckFile[] = Object.values(
  import.meta.glob<DeckFile>("../../content/b1/decks/*.json", {
    eager: true,
    import: "default",
  }),
);
