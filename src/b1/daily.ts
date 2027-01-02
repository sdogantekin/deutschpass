import { addDays, weekOf } from "../lib/day";
import type { CardDay, Progress } from "../progress/progress";

/** The goal, for all decks together. The same for everybody (D62). */
export const NEW_CARDS_A_DAY = 10;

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
    streak: last && last.day >= today ? last.streak : cardStreakOn(last, today) + 1,
  };
}

/** For all decks together, also beyond the goal. */
export function newCardsOn(last: CardDay | null, today: string): number {
  return last?.day === today ? last.newCards : 0;
}

/** Up to the goal, which blocks nothing (D39). */
export function newCardsLeft(last: CardDay | null, today: string): number {
  return Math.max(NEW_CARDS_A_DAY - newCardsOn(last, today), 0);
}

/** The saved streak, only of days with cards. It ends once a whole day is missed. */
function cardStreakOn(last: CardDay | null, today: string): number {
  return last && last.day >= addDays(today, -1) ? last.streak : 0;
}

type Days = Pick<Progress, "cardsByDay" | "cardDay" | "tips">;

const MAX_STREAK = 10_000; // days, so that damaged data cannot stop the page

/**
 * Practiced days in a row up to today, or up to yesterday while today is still open.
 * The streak that the user sees (D60).
 */
export function streakOn(progress: Days, today: string): number {
  const last = isPracticed(progress, today) ? today : addDays(today, -1);
  let days = 0;
  while (days < MAX_STREAK && isPracticed(progress, addDays(last, -days))) days++;
  return days;
}

/**
 * With a rated card, or a tip that was done for the first time (D60). Days before
 * version 3 of the progress are known only from the saved streak (D43).
 */
export function isPracticed(
  { cardsByDay, cardDay, tips }: Days,
  day: string,
): boolean {
  if (cardsByDay[day] !== undefined) return true;
  if (Object.values(tips).includes(day)) return true;
  if (!cardDay) return false;
  const daysBefore = (Date.parse(cardDay.day) - Date.parse(day)) / 86_400_000;
  return daysBefore >= 0 && daysBefore < cardDay.streak;
}

const WEEKS = 4;

/** The days of this week and of the three before, and the practiced ones of them (D65). */
export function lastWeeks(progress: Days, today: string): { days: string[]; practiced: string[] } {
  const days = Array.from({ length: WEEKS }, (_, index) =>
    weekOf(addDays(today, (index + 1 - WEEKS) * 7)),
  ).flat();
  return { days, practiced: days.filter((day) => isPracticed(progress, day)) };
}
