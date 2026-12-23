// What the session page tells the user, apart from the card itself.

import type { CardProgress } from "../progress/progress";
import type { Rating } from "./card";
import type { CardSession } from "./card-session";
import { INTERVALS, rate } from "./srs";

/** Different cards. A card that comes back after Again is not finished. */
export function sessionProgress({ cardIds, position }: CardSession): {
  finished: number;
  total: number;
} {
  const total = new Set(cardIds).size;
  return { finished: total - new Set(cardIds.slice(position)).size, total };
}

/** Days until the card comes back after this rating. 0: later in this session. */
export function daysUntilBack(
  card: CardProgress | undefined,
  rating: Rating,
  isRepeat: boolean,
  today: string,
): number {
  if (rating === "again") return 0;
  // A repeat is saved as Again, whatever the user chooses (D34).
  return INTERVALS[rate(card, isRepeat ? "again" : rating, today).box - 1];
}
