import { addDays } from "../lib/day";
import type { CardDay } from "../progress/progress";
import type { NewCardGoal } from "./card";

/** New cards that the user can add at once after the goal. */
export const EXTRA_NEW_CARDS = 10;

export function afterRating(
  last: CardDay | null,
  isNew: boolean,
  today: string,
): CardDay {
  const newCards = newCardsOn(last, today);
  return {
    day: today,
    newCards: isNew ? newCards + 1 : newCards,
    // The same day, or the clock was set back: the streak stays.
    streak: last && last.day >= today ? last.streak : streakOn(last, today) + 1,
  };
}

/** For all decks together, also beyond the goal. */
export function newCardsOn(last: CardDay | null, today: string): number {
  return last?.day === today ? last.newCards : 0;
}

/** Up to the goal, which blocks nothing (D39). */
export function newCardsLeft(
  last: CardDay | null,
  goal: NewCardGoal,
  today: string,
): number {
  return Math.max(goal - newCardsOn(last, today), 0);
}

/** Still shown on the day after the last rating, until that day is over. */
export function streakOn(last: CardDay | null, today: string): number {
  return last && last.day >= addDays(today, -1) ? last.streak : 0;
}
