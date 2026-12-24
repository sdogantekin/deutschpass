import { afterEach, expect, test, vi } from "vitest";
import { addDays, isDay, localDay, weekOf } from "../../src/lib/day";

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  // Berlin is one hour ahead of UTC in winter and two in summer.
  ["Europe/Berlin", "2026-12-23T22:59:59Z", "2026-12-23"],
  ["Europe/Berlin", "2026-12-23T23:00:00Z", "2026-12-24"],
  ["Europe/Berlin", "2026-12-31T22:59:59Z", "2026-12-31"],
  ["Europe/Berlin", "2026-12-31T23:00:00Z", "2027-01-01"],
  // Summer time starts on 29 March and ends on 25 October.
  ["Europe/Berlin", "2026-03-28T23:00:00Z", "2026-03-29"],
  ["Europe/Berlin", "2026-03-29T21:59:59Z", "2026-03-29"],
  ["Europe/Berlin", "2026-03-29T22:00:00Z", "2026-03-30"],
  ["Europe/Berlin", "2026-10-24T22:00:00Z", "2026-10-25"],
  ["Europe/Berlin", "2026-10-25T22:59:59Z", "2026-10-25"],
  ["Europe/Berlin", "2026-10-25T23:00:00Z", "2026-10-26"],
  ["America/Los_Angeles", "2026-12-24T07:59:59Z", "2026-12-23"],
])("in %s, %s is on %s", (timeZone, time, day) => {
  vi.stubEnv("TZ", timeZone);
  expect(localDay(Date.parse(time))).toBe(day);
});

test.each(["Europe/Berlin", "America/Los_Angeles", "Pacific/Auckland"])(
  "adding days gives the same result in %s",
  (timeZone) => {
    vi.stubEnv("TZ", timeZone);
    expect(addDays("2026-12-23", 0)).toBe("2026-12-23");
    expect(addDays("2026-12-23", 14)).toBe("2027-01-06");
    expect(addDays("2026-03-28", 1)).toBe("2026-03-29");
    expect(addDays("2026-03-28", 3)).toBe("2026-03-31");
    expect(addDays("2026-10-24", 3)).toBe("2026-10-27");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
  },
);

test.each([
  ["2026-12-21", "2026-12-21", "2026-12-27"], // a Monday
  ["2026-12-24", "2026-12-21", "2026-12-27"],
  ["2026-12-27", "2026-12-21", "2026-12-27"], // a Sunday
  ["2027-01-01", "2026-12-28", "2027-01-03"],
  ["2026-12-31", "2026-12-28", "2027-01-03"],
  ["2028-02-29", "2028-02-28", "2028-03-05"],
  ["2026-03-29", "2026-03-23", "2026-03-29"], // 23 hours
  ["2026-10-25", "2026-10-19", "2026-10-25"], // 25 hours
])("the week of %s goes from %s to %s", (day, monday, sunday) => {
  for (const timeZone of ["Europe/Berlin", "America/Los_Angeles", "Pacific/Auckland"]) {
    vi.stubEnv("TZ", timeZone);
    const week = weekOf(day);
    expect(week).toEqual([0, 1, 2, 3, 4, 5, 6].map((days) => addDays(monday, days)));
    expect(week.at(-1)).toBe(sunday);
    expect(week).toContain(day);
  }
});

test.each(["2026-12-23", "2026-01-01", "2028-02-29"])("%s is a day", (day) => {
  expect(isDay(day)).toBe(true);
});

test.each([
  "2026-02-30",
  "2026-02-29",
  "2026-04-31",
  "2026-13-01",
  "2026-00-10",
  "2026-01-00",
  "2026-1-1",
  "2026-12-23T00:00:00Z",
  " 2026-12-23",
  "2026-12-23\n",
  "",
  20261223,
  null,
  undefined,
])("%j is not a day", (value) => {
  expect(isDay(value)).toBe(false);
});
