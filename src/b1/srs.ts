// The only file that knows boxes and intervals (D34).

import { addDays } from "../lib/day";
import type { CardProgress } from "../progress/progress";
import type { Rating } from "./card";

/** Days until a card is due again, for box 1 to 5. */
export const INTERVALS = [1, 3, 7, 14, 30] as const;

const KNOWN_FROM_BOX = 4;

/** A new card is rated as if it were in box 1. */
export function rate(
  card: CardProgress | undefined,
  rating: Rating,
  today: string,
): CardProgress {
  const box = nextBox(card?.box ?? 1, rating);
  return { box, due: addDays(today, INTERVALS[box - 1]) };
}

/** False for a new card. */
export function isDue(card: CardProgress | undefined, today: string): boolean {
  return card !== undefined && card.due <= today;
}

export function stageOf(
  card: CardProgress | undefined,
): "new" | "learning" | "known" {
  if (!card) return "new";
  return card.box < KNOWN_FROM_BOX ? "learning" : "known";
}

function nextBox(box: CardProgress["box"], rating: Rating): CardProgress["box"] {
  switch (rating) {
    case "again":
      return 1;
    case "hard":
      return box;
    case "good":
      return Math.min(box + 1, 5) as CardProgress["box"];
    case "easy":
      return Math.min(box + 2, 5) as CardProgress["box"];
  }
}
