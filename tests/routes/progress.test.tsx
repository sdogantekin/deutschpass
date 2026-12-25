import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { CARD_IDS, FACTS } from "../../src/content-facts";
import { addDays } from "../../src/lib/day";
import { emptyProgress, type ExamAttempt, type Progress } from "../../src/progress/progress";

const KEY = "deutschpass.progress";
const TODAY = "2026-03-10"; // a Tuesday

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(`${TODAY}T12:00`) });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

async function open(progress: Partial<Progress> | null, language = "en") {
  cleanup();
  vi.resetModules();
  if (progress) {
    localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
  }
  const { openApp } = await import("../app");
  return openApp(`/${language}/progress`);
}

const main = () => screen.getByRole("main");
const box = (name: string) =>
  screen.getByRole("heading", { level: 2, name }).closest("section")!;
const links = (area: Element) =>
  within(area as HTMLElement).queryAllByRole("link")
    .map((link) => [link.textContent, link.getAttribute("href")]);

const exam = (score: number, day: number): ExamAttempt => ({
  startedAt: new Date(2026, 1, day, 12).getTime(),
  state: "be",
  questionIds: Array.from({ length: 33 }, (_, index) => `gen-${String(index + 1).padStart(3, "0")}`),
  answers: Array(33).fill(0),
  score,
  durationSec: 600,
});
const WRONG: Progress["results"] = {
  "gen-001": { correct: 0, wrong: 1, streak: 0 },
  "gen-002": { correct: 0, wrong: 2, streak: 0 },
};
/** The numbers on the bars, from left to right, with "!" for a failed exam. */
const bars = () =>
  [...main().querySelectorAll("[aria-hidden] .tabular-nums")]
    .map((label) => {
      const isFailed = !label.parentElement!.querySelector(".bg-correct");
      return `${label.textContent}${isFailed ? "!" : ""}`;
    })
    .reverse(); // the row runs from the right

test.each([
  ["tr", "Sonuçların burada görünecek. Nereden başlamak istersin?"],
  ["en", "Your results will appear here. Where would you like to start?"],
])("a new user sees an invitation with both ways to start in %s", async (language, text) => {
  await open(null, language);
  expect(screen.getByText(text)).toBeDefined();
  expect(links(main()).map(([, href]) => href)).toEqual([`/${language}/test`, `/${language}/b1`]);
  expect(main().querySelector("section, h2, [style]")).toBeNull();
});

test("the last eight exams, from old to new, with the line at 17", async () => {
  const scores = [33, 9, 16, 17, 0, 24, 15, 20, 28];
  await open({ attempts: scores.map((score, index) => exam(score, index + 1)), results: WRONG });
  expect(bars()).toEqual(["9!", "16!", "17", "0!", "24", "15!", "20", "28"]);
  const area = box("Citizenship test");
  const spoken = within(area).getAllByRole("listitem").map((item) => item.textContent!);
  expect(spoken).toHaveLength(8);
  expect(spoken[0]).toMatch(/2 .*2026.*: .*9.*33.*, /);
  expect(area.querySelector("[aria-hidden]")!.textContent).toContain("Pass17");
  expect(area.textContent).toContain("Average of your last 3 exam simulations: 21 of 33 correct.");
  expect(links(area)).toEqual([
    ["Review 2 wrong questions", "/en/test/review"],
    ["All results", "/en/test/results"],
  ]);
  // The other section shows its way to start.
  expect(links(box("German B1"))).toEqual([["Prepare for German B1", "/en/b1"]]);
  expect(screen.queryByText("Days you practiced German")).toBeNull();
});

test("one exam needs no average, and without wrong questions there is no review", async () => {
  await open({ attempts: [exam(33, 1)] }, "tr");
  expect(bars()).toEqual(["33"]);
  expect(box("Vatandaşlık testi").textContent).not.toMatch(/ortalama/);
  expect(links(box("Vatandaşlık testi"))).toEqual([["Bütün sonuçlar", "/tr/test/results"]]);
});

test("answers without an exam: how many, and the way to the exam", async () => {
  await open({ results: WRONG });
  const area = box("Citizenship test");
  expect(within(area).getByText("Answered: 2 of 300 questions")).toBeDefined();
  expect(links(area).map(([, href]) => href)).toEqual(["/en/test/review", "/en/test/exam"]);
  expect(bars()).toEqual([]);
});

test("wrong questions of a state that is no longer chosen do not count", async () => {
  const wrong = { correct: 0, wrong: 1, streak: 0 };
  await open({ state: "be", results: { ...WRONG, "be-001": wrong, "by-001": wrong } });
  const area = box("Citizenship test");
  expect(within(area).getByText("Answered: 3 of 310 questions")).toBeDefined();
  expect(links(area)[0][0]).toBe("Review 3 wrong questions");
});

test("without a day in the last four weeks, there is no box for the days", async () => {
  const card = { box: 1, due: TODAY } as const;
  await open({ cards: { [CARD_IDS[0].id]: card }, cardsByDay: { "2026-02-15": 3 } }, "tr");
  expect(within(box("Almanca B1")).getByText("Öğreniyorsun: 1")).toBeDefined();
  expect(screen.queryByText("Almanca çalıştığın günler")).toBeNull();
});

test("words by stage, lessons, and the days of the last four weeks", async () => {
  const [one, two, three] = CARD_IDS.map(({ id }) => id);
  await open({
    cards: {
      [one]: { box: 5, due: addDays(TODAY, 9) },
      [two]: { box: 1, due: TODAY },
      [three]: { box: 2, due: TODAY },
      "removed-001": { box: 5, due: TODAY },
    },
    // The Sunday before these four weeks, their first Monday, and yesterday.
    cardsByDay: { "2026-02-15": 3, "2026-02-16": 3, "2026-03-09": 1 },
    cardDay: { day: "2026-03-09", newCards: 1, streak: 1 },
    tips: { [FACTS.tips[0].slug]: "2026-02-20" },
  });
  const area = box("German B1");
  expect(area.textContent).toContain(`3 / ${CARD_IDS.length}`);
  expect(within(area).getByText("You know: 1")).toBeDefined();
  expect(within(area).getByText("Learning: 2")).toBeDefined();
  expect(area.textContent).toContain(`1 / ${FACTS.tips.length}`);

  const days = box("Days you practiced German");
  expect(within(days).getByText("3 days in the last 4 weeks")).toBeDefined();
  expect(within(days).getByText("You practiced on: 16 February, 20 February, 9 March")).toBeDefined();
  const signs = [...days.querySelectorAll("svg")].map((sign) =>
    sign.querySelector("path") ? "x" : sign.querySelector("circle") ? "o" : ".",
  );
  expect(signs.join("")).toBe(["x...x..", ".......", ".......", "xo....."].join(""));
  expect(links(box("Citizenship test"))).toEqual([["Prepare for the citizenship test", "/en/test"]]);
});

test("the language switch keeps the page and its numbers", async () => {
  const router = await open({ attempts: [exam(21, 1)] });
  fireEvent.click(screen.getByRole("link", { name: /Türkçe/ }));
  expect(await screen.findByRole("heading", { level: 1, name: "İlerlemem" })).toBeDefined();
  expect(router.state.location.pathname).toBe("/tr/progress");
  expect(bars()).toEqual(["21"]);
});

test("the prerendered page is the invitation, hidden from returning users", async () => {
  vi.resetModules();
  const { default: Page } = await import("../../src/routes/progress");
  const page = document.createElement("div");
  page.innerHTML = renderToString(
    <RouterProvider
      router={createMemoryRouter([{ path: "/en/progress", Component: Page }], {
        initialEntries: ["/en/progress"],
      })}
    />,
  );
  const hidden = page.querySelector(".until-progress")!;
  expect(hidden.querySelectorAll("a")).toHaveLength(2);
  expect(hidden.querySelector(".loading-note")).not.toBeNull();
});
