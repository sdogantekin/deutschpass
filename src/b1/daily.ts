import { addDays } from "../lib/day";
import type { CardDay } from "../progress/progress";
import type { NewCardLimit } from "./card";

export function afterRating(
  last: CardDay | null,
  isNew: boolean,
  today: string,
): CardDay {
  const newCards = last?.day === today ? last.newCards : 0;
  return {
    day: today,
    newCards: isNew ? newCards + 1 : newCards,
    // The same day, or the clock was set back: the streak stays.
    streak: last && last.day >= today ? last.streak : streakOn(last, today) + 1,
  };
}

/** For all decks together. */
export function newCardsLeft(
  last: CardDay | null,
  limit: NewCardLimit,
  today: string,
): number {
  return last?.day === today ? Math.max(limit - last.newCards, 0) : limit;
}

/** Still shown on the day after the last rating, until that day is over. */
export function streakOn(last: CardDay | null, today: string): number {
  return last && last.day >= addDays(today, -1) ? last.streak : 0;
}
