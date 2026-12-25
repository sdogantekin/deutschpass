// The only file that knows boxes and intervals (D34).

import { addDays } from "../lib/day";
import type { CardProgress } from "../progress/progress";
import type { Rating } from "./card";

/** Days until a card is due again, for box 1 to 5. */
const INTERVALS = [1, 3, 7, 14, 30] as const;

/** For a new card with Yes: the user knew the word before (D64). */
const KNEW_IT_BOX = 3;

const KNOWN_FROM_BOX = 4;

export function rate(
  card: CardProgress | undefined,
  rating: Rating,
  today: string,
): CardProgress {
  const box = nextBox(card, rating);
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

function nextBox(
  card: CardProgress | undefined,
  rating: Rating,
): CardProgress["box"] {
  if (rating === "again") return 1;
  if (!card) return KNEW_IT_BOX;
  return Math.min(card.box + 1, 5) as CardProgress["box"];
}
