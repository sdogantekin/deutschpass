import { isPracticed } from "../../src/b1/daily";
import { addDays, localDay } from "../../src/lib/day";
import type { Progress } from "../../src/progress";

const REMINDER_HOUR = 19;
const DAYS = 14; // with today. Then it stops, so that nobody is bothered for long.

/**
 * The days that get a reminder. None for a practiced day, or once the hour is over.
 * "practicedOn": a day with practice that the progress does not know, see reminder.ts.
 */
export function reminderDays(
  progress: Progress,
  practicedOn: string | null,
  now: number,
): string[] {
  const today = localDay(now);
  return Array.from({ length: DAYS }, (_, index) => addDays(today, index)).filter(
    (day) =>
      !isPracticed(progress, day) && day !== practicedOn && reminderTime(day).getTime() > now,
  );
}

/** In the time zone of the phone, so summer time needs no care. */
export function reminderTime(day: string): Date {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date, REMINDER_HOUR);
}
