import { act, cleanup, render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { emptyProgress, type Progress } from "../../src/progress/progress";

const KEY = "deutschpass.progress";
const TODAY = "2026-03-10"; // a Tuesday

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(`${TODAY}T12:00`) });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

async function open(language = "en") {
  cleanup();
  vi.resetModules();
  const { Week } = await import("../../src/components/week");
  const path = `/${language}`;
  const router = createMemoryRouter([{ path, Component: Week }], { initialEntries: [path] });
  render(<RouterProvider router={router} />);
}

const save = (progress: Partial<Progress>) =>
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
const goTo = (time: string) => {
  vi.setSystemTime(new Date(time));
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
};
const days = () =>
  within(screen.getByRole("list", { name: /^(This week|Bu hafta)$/ })).getAllByRole("listitem");
const week = () => days().map((day) => day.querySelector(".sr-only")!.textContent);
const names = () => days().map((day) => day.querySelector("[aria-hidden]")!.textContent);
const signs = () =>
  days().map((day) =>
    day.querySelector("path") ? "check" : day.querySelector("circle") ? "dot" : "",
  );

test.each([
  [
    "tr",
    ["Pazartesi, çalıştın", "Salı, bugün, çalıştın", "Çarşamba, boş", "Perşembe, boş", "Cuma, boş", "Cumartesi, boş", "Pazar, boş"],
    ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"],
  ],
  [
    "en",
    ["Monday, practiced", "Tuesday, today, practiced", "Wednesday, no cards or lessons", "Thursday, no cards or lessons", "Friday, no cards or lessons", "Saturday, no cards or lessons", "Sunday, no cards or lessons"],
    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  ],
])("the week in %s", async (language, texts, short) => {
  save({ cardDay: { day: TODAY, newCards: 0, streak: 3 } });
  await open(language);
  expect(week()).toEqual(texts);
  expect(names()).toEqual(short);
});

test("the day names are right west of UTC too", async () => {
  vi.stubEnv("TZ", "America/Los_Angeles");
  vi.setSystemTime(new Date("2026-03-10T23:30"));
  await open();
  expect(week().slice(0, 2)).toEqual(["Monday, no cards or lessons", "Tuesday, today"]);
  expect(names()[0]).toBe("Mon");
});

test("done, today, and open have different signs, and a missed day looks open", async () => {
  save({ cardsByDay: { "2026-03-09": 4 }, cardDay: { day: "2026-03-09", newCards: 4, streak: 1 } });
  await open();
  expect(signs()).toEqual(["check", "dot", "", "", "", "", ""]);
  // Practiced today, in another tab.
  save({
    cardsByDay: { "2026-03-09": 4, [TODAY]: 1 },
    cardDay: { day: TODAY, newCards: 1, streak: 2 },
  });
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });
  expect(signs()).toEqual(["check", "check", "", "", "", "", ""]);
  goTo("2026-03-12T12:00");
  expect(signs()).toEqual(["check", "check", "", "dot", "", "", ""]);
  expect(week().slice(1, 4)).toEqual(["Tuesday, practiced", "Wednesday, no cards or lessons", "Thursday, today"]);
});

test("the week changes on Monday, over a new month and a new year", async () => {
  vi.setSystemTime(new Date("2027-01-03T23:59"));
  save({
    // Practiced before a missed Friday, and since then for two days.
    cardsByDay: { "2026-12-29": 3, "2027-01-02": 2, "2027-01-03": 1 },
    cardDay: { day: "2027-01-03", newCards: 0, streak: 2 },
  });
  await open();
  expect(week()).toEqual([
    "Monday, no cards or lessons", "Tuesday, practiced", "Wednesday, no cards or lessons", "Thursday, no cards or lessons",
    "Friday, no cards or lessons", "Saturday, practiced", "Sunday, today, practiced",
  ]);
  goTo("2027-01-04T00:00");
  expect(week()[0]).toBe("Monday, today");
  expect(week().slice(1).every((day) => day!.endsWith(", no cards or lessons"))).toBe(true);
});
