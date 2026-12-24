// Calendar days are strings like "2026-12-23" and compare with < (D34).

/** The day in the time zone of the device. Only this function uses the time zone. */
export function localDay(now: number): string {
  const date = new Date(now);
  return [
    String(date.getFullYear()).padStart(4, "0"),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

/** Calculates in UTC, so summer time has no effect. */
export function addDays(day: string, days: number): string {
  const date = new Date(day);
  date.setUTCDate(date.getUTCDate() + days);
  return utcDay(date);
}

/** The 7 days from Monday to Sunday with this day. */
export function weekOf(day: string): string[] {
  const sinceMonday = (new Date(day).getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, index) =>
    addDays(day, index - sinceMonday),
  );
}

export function isDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(value);
  // Some browsers read 2026-02-30 as 2 March, so the day must also come back.
  return !Number.isNaN(date.getTime()) && utcDay(date) === value;
}

function utcDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}
