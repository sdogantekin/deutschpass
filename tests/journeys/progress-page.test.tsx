import { act, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import catalog from "../../content/citizenship/questions.json";
import { CARD_IDS, FACTS } from "../../src/content-facts";
import { emptyProgress } from "../../src/progress/progress";
import progressV1 from "../fixtures/progress-v1.json";
import progressV2 from "../fixtures/progress-v2.json";
import progressV3 from "../fixtures/progress-v3.json";
import progressV4 from "../fixtures/progress-v4.json";
import { seededRandom } from "../fixtures/random";
import { firstCards, KEY, openTab, saved, type Tab } from "./cards";

// "My progress" says the same as the other pages, after real use and with old
// saved data. The expected numbers are worked out by hand.

vi.mock("../../src/analytics");

beforeEach(() => {
  localStorage.clear();
  vi.stubEnv("TZ", "Europe/Berlin");
  // The clock stands still until a test moves it. Timers are real.
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-23T18:00") }); // a Wednesday
  vi.spyOn(Math, "random").mockImplementation(seededRandom(1));
  // Not in jsdom.
  Element.prototype.scrollIntoView = vi.fn();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const WORDS = CARD_IDS.length;
const LESSONS = FACTS.tips.length;
const AVERAGE = /Average of your last .* correct\./;
const numberIn = (text: string, pattern: RegExp) => Number(pattern.exec(text)?.[1] ?? 0);

/** The numbers on /en/progress, after a check that the other pages say the same. */
async function progressNumbers(tab: Tab) {
  await tab.goTo("/en/progress");
  const text = tab.text();
  const signs = [...tab.main().querySelectorAll("[aria-hidden] svg")];
  const shown = {
    exams: [...tab.main().querySelectorAll("ol li")].map((exam) =>
      numberIn(exam.textContent!, /: (\d+) of 33/),
    ),
    average: AVERAGE.exec(text)?.[0],
    wrong: numberIn(text, /Review (\d+) wrong/),
    known: numberIn(text, /You know: (\d+)/),
    learning: numberIn(text, /Learning: (\d+)/),
    lessons: numberIn(text, new RegExp(`Mini lessons(\\d+) / ${LESSONS}`)),
    days: /You practiced on: ([\w ,]+?)(?=Mon|$)/.exec(text)?.[1],
  };
  const started = shown.known + shown.learning;
  if (started > 0) expect(text).toContain(`Words${started} / ${WORDS}`);

  // Home and German B1. "numbers" also compares these two with each other.
  const { practiced, decks } = await tab.numbers();
  expect(practiced).toBe(started);
  expect(Object.values(decks).reduce((sum, [, known]) => sum + known, 0)).toBe(shown.known);
  await tab.goTo("/en/b1");
  expect(numberIn(tab.text(), new RegExp(`(\\d+) / ${LESSONS} done`))).toBe(shown.lessons);
  await tab.goTo("/en");
  expect(tab.text()).toContain(`Mini lessons ${shown.lessons} / ${LESSONS}`);
  expect(numberIn(tab.text(), /Your mistakes (\d+) question/)).toBe(shown.wrong);
  if (shown.days) {
    expect(signs.slice(-7).map((sign) => !!sign.querySelector("path"))).toEqual(
      tab.week().map((day) => day.includes("practiced")),
    );
  }

  await tab.goTo("/en/test/review");
  await waitFor(() => expect(tab.main().querySelector("[type=radio]")).not.toBeNull());
  expect(numberIn(tab.main().querySelector("label:has([type=radio])")!.textContent!, /(\d+)/)).toBe(shown.wrong);

  await tab.goTo("/en/test/results");
  await waitFor(() => expect(tab.text()).not.toContain("Loading"));
  const history = [...tab.main().querySelectorAll(":scope > div ol > li")].map((exam) =>
    numberIn(exam.textContent!, /: (\d+) of 33/),
  );
  expect(history.reverse()).toEqual(shown.exams); // the newest exam comes first
  expect(AVERAGE.exec(tab.text())?.[0]).toBe(shown.average);
  return shown;
}

/** The first answers are right, the next ones wrong, the rest stays open. */
async function takeExam(tab: Tab, right: number, wrong: number) {
  await tab.goTo("/en/test/exam");
  await waitFor(() => expect(tab.text()).toContain("Start exam"));
  tab.press("Start exam");
  const { questionIds } = saved().exam!;
  for (const [index, id] of questionIds.slice(0, right + wrong).entries()) {
    const { correctIndex } = catalog.find((question) => question.id === id)!;
    const options = tab.main().querySelectorAll("article input[type=radio]");
    tab.click(options[(correctIndex + (index < right ? 0 : 1)) % 4]);
    if (index < 32) tab.press("Next");
  }
  tab.press("Finish exam");
  tab.press("Finish and see the result");
  await waitFor(() => expect(tab.text()).toContain(`${right} of 33 correct`));
  return questionIds.slice(right, right + wrong);
}
const hasConfetti = (tab: Tab) => !!tab.root.querySelector("[class*=confetti]");

/** Answers all five exercises, right or wrong. Both count as done. */
function finishLesson(tab: Tab) {
  tab.press("Try 5 questions");
  for (let number = 1; number <= 5; number++) {
    const isBuild = !!within(tab.main()).queryByRole("button", { name: "Check" });
    if (isBuild) {
      const parts = () => tab.main().querySelector("ul button:not([disabled])");
      for (let part = parts(); part; part = parts()) tab.click(part);
      tab.press("Check");
    } else {
      tab.click(tab.main().querySelector("ul button")!);
    }
    tab.press(number < 5 ? "Next" : "See the result");
  }
}

test("cards with Yes and No, a lesson, and two exams: all pages agree after each part", async () => {
  const [due] = firstCards("arbeit", 1);
  localStorage.setItem(KEY, JSON.stringify({
    ...emptyProgress(),
    state: "be",
    cards: { [due]: { box: 3, due: "2026-12-23" } },
    cardsByDay: { "2026-12-09": 1 },
    cardDay: { day: "2026-12-09", newCards: 1, streak: 1 },
  }));

  // The due word becomes a learned one, and 10 new words follow.
  const tab = await openTab("/en/b1/cards/arbeit");
  tab.press("Study today's 11 cards");
  tab.rate("good", "again", "again");
  while (tab.main().querySelector("article")) tab.rate("good");
  const cards = {
    exams: [], average: undefined, wrong: 0, known: 1, learning: 10, lessons: 0,
    days: "9 December, 23 December",
  };
  expect(await progressNumbers(tab)).toEqual(cards);

  await tab.goTo(`/en/b1/lessons/${FACTS.tips[0].slug}`);
  finishLesson(tab);
  expect(await progressNumbers(tab)).toEqual({ ...cards, lessons: 1 });

  const wrong = await takeExam(tab, 17, 16);
  expect(hasConfetti(tab)).toBe(true);
  expect(await progressNumbers(tab)).toEqual({ ...cards, lessons: 1, exams: [17], wrong: 16 });

  // Open answers are not wrong ones. One right answer is not enough to leave the list.
  wrong.push(...(await takeExam(tab, 16, 10)));
  expect(hasConfetti(tab)).toBe(false);
  const all = {
    ...cards,
    lessons: 1,
    exams: [17, 16],
    average: "Average of your last 2 exam simulations: 16.5 of 33 correct.",
    wrong: new Set(wrong).size,
  };
  expect(await progressNumbers(tab)).toEqual(all);
});

test.each([
  ["1", progressV1, "2026-12-23T19:10", { wrong: 8, learning: 0, days: undefined }],
  ["2", progressV2, "2026-12-23T20:00", { wrong: 8, learning: 14, days: "22 December, 23 December" }],
  ["3", progressV3, "2026-12-25T10:00", { wrong: 11, learning: 19, days: "22 December, 23 December, 24 December" }],
  // From the app of M3e, before the decks and lessons of M3f.
  ["4", progressV4, "2026-12-25T10:00", { exams: [7], wrong: 23, learning: 40, lessons: 3, days: "21 December, 22 December, 24 December" }],
])("progress of version %s: the pages agree, and reading saves nothing", async (_, old, time, expected) => {
  vi.setSystemTime(new Date(time));
  const text = JSON.stringify(old);
  localStorage.setItem(KEY, text);
  const tab = await openTab("/en");
  expect(await progressNumbers(tab)).toEqual({
    exams: [22], average: undefined, known: 0, lessons: 0, ...expected,
  });
  await act(async () => {});
  expect(localStorage.getItem(KEY)).toBe(text);
});
