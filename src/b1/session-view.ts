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

/**
 * How the session went, by the first rating of each card. A card that came back
 * after Again was not remembered, whatever its later ratings are (D41).
 */
export function sessionReport({ cardIds, ratings }: CardSession): {
  cards: number;
  remembered: number;
  hard: number;
  again: number;
  hardIds: string[]; // hard and again, in the order of the session
} {
  const ids = [...new Set(cardIds)];
  const hard = ids.filter((id) => ratings[id] === "hard").length;
  const again = ids.filter((id) => ratings[id] === "again").length;
  return {
    cards: ids.length,
    remembered: ids.length - hard - again,
    hard,
    again,
    hardIds: ids.filter((id) => ratings[id] === "hard" || ratings[id] === "again"),
  };
}

/** The one thing to do after a session (D41). `today` is for all decks. */
export function nextStep(
  hardCount: number,
  today: { due: number; fresh: number },
): "practice" | "more_cards" | "tomorrow" {
  if (hardCount > 0) return "practice";
  return today.due + today.fresh > 0 ? "more_cards" : "tomorrow";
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
