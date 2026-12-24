import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import catalogJson from "../../content/citizenship/questions.json";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import { seededRandom } from "../fixtures/random";

// Whole visits through the real pages with the real questions. After each part,
// every page must show the numbers that follow from the answers given so far.

vi.mock("../../src/analytics");

const KEY = "deutschpass.progress";
const MINUTE = 60_000;
const START = new Date(2026, 11, 23, 14, 30).getTime();

type Router = ReturnType<typeof import("../app").openApp>;

beforeEach(() => {
  localStorage.clear();
  // The clock stands still until a test moves it. Timers are real.
  vi.useFakeTimers({ toFake: ["Date"], now: START });
  vi.spyOn(Math, "random").mockImplementation(seededRandom(1));
  // Not in jsdom.
  Element.prototype.scrollIntoView = vi.fn();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** A new copy of the app, like a new tab. Other tabs stay open. */
async function openTab(url: string) {
  vi.resetModules();
  const { openApp } = await import("../app");
  const router = openApp(url);
  const tab = document.body.lastElementChild as HTMLElement;
  await waitFor(() => expect(tab.textContent).not.toContain("Loading questions"));
  return { router, tab, press: (name: string) => press(name, tab) };
}

async function reload(url: string): Promise<Router> {
  cleanup();
  return (await openTab(url)).router;
}

const saved = (): Progress => JSON.parse(localStorage.getItem(KEY)!);
const question = (id: string) => catalogJson.find((q) => q.id === id)!;
const page = () => screen.getByRole("main").textContent!;
const path = (router: Router) => router.state.location.pathname;

const press = (name: string, tab = document.body) =>
  fireEvent.click(within(tab).getByRole("button", { name }));
/** Clicks a radio button by its value, which is the same in both languages. */
const pick = (value: string) =>
  fireEvent.click(document.querySelector(`input[type="radio"][value="${value}"]`)!);
const chooseState = (state: string) =>
  fireEvent.change(screen.getByRole("combobox"), { target: { value: state } });

async function follow(link: RegExp, heading: string) {
  fireEvent.click(within(screen.getByRole("main")).getByRole("link", { name: link }));
  await screen.findByRole("heading", { level: 1, name: heading });
}

/** What the user answered, per question and in order. True: correct. */
type Given = Record<string, boolean[]>;

/** Answers the question on screen, in practice or in an exam. */
function answer(id: string, correct: boolean, tab = document.body) {
  const article = tab.querySelector("article")!;
  expect(article.textContent).toContain(question(id).text.de);
  const options = article.querySelectorAll("li button, input[type=radio]");
  fireEvent.click(options[(question(id).correctIndex + (correct ? 0 : 1)) % 4]);
}

function practice(given: Given, id: string, correct: boolean, tab?: HTMLElement) {
  answer(id, correct, tab);
  (given[id] ??= []).push(correct);
}

/** Answers questions of the running exam, from the one on screen on. */
function answerExam(results: boolean[], tab = document.body) {
  for (const correct of results) {
    const { questionIds, position } = saved().exam!;
    answer(questionIds[position], correct, tab);
    press("Next", tab);
  }
}

/** Every number about the progress that the pages show. */
async function numbersOnAllPages(router: Router, language: "en" | "tr" = "en") {
  const goTo = async (url: string) => {
    await act(() => router.navigate(`/${language}${url}`));
    expect(path(router)).toBe(`/${language}${url}`);
  };
  const numbersIn = (text: string) => text.match(/\d+/g)!.map(Number);
  const lines = (pattern: RegExp) =>
    screen.queryAllByText(pattern).map((line) => numbersIn(line.textContent!));
  const ANSWERED = /^(Questions answered|Cevapladığın sorular): /;
  const ACCURACY = /^(Correct answers|Doğru cevaplar) \(/;
  const AVERAGE = /exam simulations?( so far)?: |sınav simülasyonu/;

  await goTo("");
  const home = {
    answered: lines(ANSWERED)[0]?.[0] ?? 0,
    average: screen.queryByText(AVERAGE)?.textContent,
  };

  await goTo("/test");
  const test = {
    answered: lines(/^(Answered|Cevapladığın): \d+ .* (questions|soru)$/)[0],
    toReview: Number(
      screen.getByRole("link", { name: /^(Mistakes and|Yanlışların ve)/ }).textContent!.match(/\d+/)?.[0] ?? 0,
    ),
  };

  await goTo("/test/practice");
  const restart = screen.queryByRole("button", { name: /^(New practice|Yeni alıştırma)$/ });
  if (restart) fireEvent.click(restart);
  const [all, unseen, wrong, bookmarked] = ["all", "unseen", "wrong", "bookmarked"].map(
    (filter) => {
      pick(filter);
      return lines(/^(Questions|Soru sayısı): \d+$/)[0]?.[0] ?? 0;
    },
  );

  await goTo("/test/review");
  const review = screen.getAllByRole("radio").map(
    (radio) => numbersIn(radio.closest("label")!.textContent!)[0],
  );

  await goTo("/test/results");
  const results = {
    answered: lines(ANSWERED),
    accuracy: lines(ACCURACY),
    average: screen.queryByText(AVERAGE, { selector: "section p" })?.textContent,
    history: document.querySelectorAll("ol > li").length,
  };

  return { home, test, practice: { all, unseen, wrong, bookmarked }, review, results };
}

/** The same numbers, worked out from what the user did. */
function expectedNumbers({
  given,
  bookmarks,
  state,
  exams = 0,
  average,
}: {
  given: Given;
  bookmarks: string[];
  state: string;
  exams?: number;
  average?: string;
}): Awaited<ReturnType<typeof numbersOnAllPages>> {
  const isShown = (id: string) => id.startsWith("gen-") || id.startsWith(`${state}-`);
  const shown = Object.entries(given).filter(([id]) => isShown(id));
  const scopes = [["gen-", 300], [`${state}-`, 10]] as const;
  const answersOf = (prefix: string) =>
    shown.filter(([id]) => id.startsWith(prefix)).flatMap(([, answers]) => answers);
  const wrongIds = shown
    .filter(
      ([, answers]) =>
        answers.includes(false) && answers.slice(-2).includes(false),
    )
    .map(([id]) => id);
  const wrong = wrongIds.length;
  const bookmarkedIds = bookmarks.filter(isShown);
  const bookmarked = bookmarkedIds.length;

  return {
    home: { answered: shown.length, average },
    test: {
      answered: [shown.length, 310],
      toReview: new Set([...wrongIds, ...bookmarkedIds]).size,
    },
    results: {
      answered: scopes.map(([prefix, total]) => [
        shown.filter(([id]) => id.startsWith(prefix)).length,
        total,
      ]),
      accuracy: scopes
        .map(([prefix]) => answersOf(prefix))
        .filter((answers) => answers.length > 0)
        .map((answers) => {
          const correct = answers.filter(Boolean).length;
          return [correct, answers.length, Math.floor((100 * correct) / answers.length)];
        }),
      average,
      history: exams,
    },
    practice: { all: 310, unseen: 310 - shown.length, wrong, bookmarked },
    review: [wrong, bookmarked],
  };
}

test("from the first visit to the first exam result, all pages agree", async () => {
  const given: Given = {};
  const bookmarks = ["be-002"];
  const numbers = (more = {}) => expectedNumbers({ given, bookmarks, state: "be", ...more });

  // First visit: choose a state.
  let router = await reload("/en");
  expect(page()).not.toContain("Your progress");
  await follow(/^Citizenship test/, "Citizenship test");
  chooseState("be");

  // Practice with 2 wrong answers and a bookmark.
  await act(() => router.navigate("/en/test/practice"));
  pick("state");
  pick("sequential");
  press("Start");
  practice(given, "be-001", false);
  press("Next");
  practice(given, "be-002", true);
  fireEvent.click(screen.getByRole("checkbox"));
  press("Next");
  practice(given, "be-003", false);
  press("End practice");
  expect([...document.querySelectorAll("dd")].map((dd) => dd.textContent)).toEqual([
    "1",
    "2",
    "7",
  ]);
  expect(await numbersOnAllPages(router)).toEqual(numbers());

  // Review: be-001 is answered correctly twice in a row, be-003 only with a
  // wrong answer in between, so it stays on the list.
  const sessions: Record<string, boolean>[] = [
    { "be-001": true, "be-003": true },
    { "be-001": true, "be-003": false },
    { "be-003": true },
  ];
  for (const session of sessions) {
    await act(() => router.navigate("/en/test/review"));
    press("Repeat your wrong answers");
    await screen.findByRole("heading", { level: 1, name: "Practice" });
    for (const next of Object.keys(session).length === 2 ? ["Next", "Finish"] : ["Finish"]) {
      const heading = document.querySelector("article h2")!.textContent!;
      const id = heading.includes(question("be-001").text.de) ? "be-001" : "be-003";
      practice(given, id, session[id]);
      press(next);
    }
  }
  expect(given).toEqual({
    "be-001": [false, true, true],
    "be-002": [true],
    "be-003": [false, true, false, true],
  });
  expect(await numbersOnAllPages(router)).toEqual(numbers());
  expect((await numbersOnAllPages(router)).review).toEqual([1, 1]);

  // Exam: 12 answers, a reload after 10 minutes, then the rest.
  await act(() => router.navigate("/en/test"));
  await follow(/^Exam simulation/, "Exam simulation");
  press("Start exam");
  const { questionIds } = saved().exam!;
  answerExam([...Array(8).fill(false), ...Array(4).fill(true)]);
  vi.setSystemTime(START + 10 * MINUTE);
  router = await reload("/en/test/exam");
  expect(page()).toContain("Time left: 50:00");
  expect(page()).toContain("Question 13 of 33");
  expect(page()).toContain("Answered: 12 of 33");
  expect(saved().exam!.questionIds).toEqual(questionIds);
  // The running exam does not count yet.
  expect(await numbersOnAllPages(router)).toEqual(numbers());

  // The 3 state questions at the end are correct, 5 general ones stay open.
  await act(() => router.navigate("/en/test/exam"));
  answerExam(Array(13).fill(true));
  press("Question 31");
  answerExam([true, true]);
  answer(questionIds[32], true);
  vi.setSystemTime(START + 25 * MINUTE + 9000);
  press("Finish exam");
  press("Finish and see the result");
  await screen.findByRole("heading", { level: 1, name: "Your results" });

  questionIds.forEach((id, position) => {
    if (position < 8) (given[id] ??= []).push(false);
    else if (position < 25 || position > 29) (given[id] ??= []).push(true);
  });
  const history = "23 Dec 2026, 14:30Passed: 20 of 33 correctTime used (minutes): 25:09";
  expect(page()).toContain("Wrong answers (8)");
  expect(page()).toContain("Not answered (5)");
  expect(document.querySelector("ol > li")!.textContent).toBe(history);

  const final = numbers({
    exams: 1,
    average: "1 exam simulation so far: 20 of 33 correct.",
  });
  expect(await numbersOnAllPages(router)).toEqual(final);

  // Nothing is lost or counted again after a reload.
  router = await reload("/en/test/results");
  expect(document.querySelector("ol > li")!.textContent).toBe(history);
  expect(await numbersOnAllPages(router)).toEqual(final);
});

/** Only the score matters here, not the answers. */
function earlierAttempt(score: number, index = 0): Progress["attempts"][number] {
  return {
    startedAt: START - 1000 * MINUTE + index,
    state: "be",
    questionIds: catalogJson.slice(0, 33).map(({ id }) => id),
    answers: Array(33).fill(null),
    score,
    durationSec: 600,
  };
}

test("another state or page language changes the numbers on all pages alike", async () => {
  const given: Given = {
    "gen-001": [false],
    "gen-002": [true, false, true, true],
    "be-001": [false, true],
    "be-002": [true],
    "by-001": [false],
    "by-002": [false],
    "by-003": [true],
  };
  const bookmarks = ["gen-300", "be-010", "by-001", "by-002"];
  const results = Object.fromEntries(
    Object.entries(given).map(([id, answers]) => {
      const correct = answers.filter(Boolean).length;
      const streak = answers.length - 1 - answers.lastIndexOf(false);
      return [id, { correct, wrong: answers.length - correct, streak }];
    }),
  );
  const attempts = [30, 16, 17, 17].map(earlierAttempt);
  const progress = { ...emptyProgress(), state: "be", results, bookmarks, attempts };
  localStorage.setItem(KEY, JSON.stringify(progress));
  const average = "Average of your last 3 exam simulations: 16.7 of 33 correct.";
  const numbers = (state: string, text = average) =>
    expectedNumbers({ given, bookmarks, state, exams: 4, average: text });

  const router = await reload("/en/test");
  expect(await numbersOnAllPages(router)).toEqual(numbers("be"));

  await act(() => router.navigate("/en/test"));
  press("Change");
  chooseState("by");
  expect(await numbersOnAllPages(router)).toEqual(numbers("by"));

  fireEvent.click(screen.getByRole("link", { name: "Türkçe" }));
  expect(await numbersOnAllPages(router, "tr")).toEqual(
    numbers("by", "Son 3 sınav simülasyonunun ortalaması: 33 sorudan 16,7 doğru."),
  );

  await act(() => router.navigate("/en/test"));
  press("Change");
  chooseState("be");
  expect(await numbersOnAllPages(router)).toEqual(numbers("be"));
  expect(saved()).toEqual(progress);
});

test("an exam in one tab and practice in another lose nothing, and a third tab shows both", async () => {
  // Browsers tell only the other tabs. The tab that wrote ignores it.
  const tellOtherTabs = () =>
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
    });
  const attempts = [earlierAttempt(0)];
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), state: "be", attempts }));
  const given: Given = {};

  const practiceTab = await openTab("/en/test/practice");
  pick("state");
  pick("sequential");
  practiceTab.press("Start");
  const examTab = await openTab("/en/test/exam");
  examTab.press("Start exam");
  const { questionIds } = saved().exam!;
  const homeTab = await openTab("/en"); // only shows what the others do

  // Changes in turn, first before and then after the other tab hears about them.
  answerExam([true, true], examTab.tab);
  practice(given, "be-001", false, practiceTab.tab);
  answerExam([true], examTab.tab);
  tellOtherTabs();
  expect(homeTab.tab.textContent).toContain("Questions answered: 1");
  practiceTab.press("Next");
  practice(given, "be-002", true, practiceTab.tab);
  tellOtherTabs();
  fireEvent.click(within(practiceTab.tab).getByRole("checkbox"));
  answerExam([false], examTab.tab);
  examTab.press("Finish exam");
  examTab.press("Finish and see the result");
  tellOtherTabs();
  await waitFor(() => expect(path(examTab.router)).toBe("/en/test/results"));
  expect(examTab.tab.textContent).toContain("3 of 33 correct");
  const average = "Average of your last 2 exam simulations: 1.5 of 33 correct.";
  expect(homeTab.tab.textContent).toContain("Questions answered: 6");
  expect(homeTab.tab.textContent).toContain(average);

  // The practice goes on where it was.
  expect(practiceTab.tab.textContent).toContain("Question 2 of 10");
  practiceTab.press("Next");
  practice(given, "be-003", true, practiceTab.tab);

  questionIds.slice(0, 4).forEach((id, position) => (given[id] = [position < 3]));
  const router = await reload("/en/test");
  expect(await numbersOnAllPages(router)).toEqual(
    expectedNumbers({
      given,
      bookmarks: ["be-002"],
      state: "be",
      exams: 2,
      average,
    }),
  );
});

/** An exam with 5 saved answers. Then storage is full, and 15 more follow. */
async function finishExamWithFullStorage() {
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), state: "be" }));
  const router = await reload("/en/test/exam");
  press("Start exam");
  const { questionIds } = saved().exam!;
  answerExam(Array(5).fill(true));

  const full = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("full", "QuotaExceededError");
  });
  for (const id of questionIds.slice(5, 20)) {
    answer(id, true);
    press("Next");
  }
  expect(page()).toContain("Your progress cannot be saved in this browser.");
  press("Finish exam");
  press("Finish and see the result");
  await screen.findByRole("heading", { level: 1, name: "Your results" });
  expect(page()).toContain("Passed: 20 of 33 correct");
  return { router, questionIds, full };
}

test("an exam finished with full storage counts, and is saved once there is space", async () => {
  const { router, questionIds, full } = await finishExamWithFullStorage();
  const given: Given = Object.fromEntries(questionIds.slice(0, 20).map((id) => [id, [true]]));
  const numbers = () =>
    expectedNumbers({
      given,
      bookmarks: [],
      state: "be",
      exams: 1,
      average: "1 exam simulation so far: 20 of 33 correct.",
    });
  expect(await numbersOnAllPages(router)).toEqual(numbers());
  expect(saved().attempts).toEqual([]);

  full.mockRestore();
  await act(() => router.navigate("/en/test/practice"));
  pick("unseen");
  pick("sequential");
  press("Start");
  const next = catalogJson.find(({ id }) => !(id in given))!;
  practice(given, next.id, false);
  expect(page()).not.toContain("Your progress cannot be saved");

  expect(await numbersOnAllPages(await reload("/en/test"))).toEqual(numbers());
});

test("after a reload with full storage, the exam goes on from the last saved answer", async () => {
  const { questionIds, full } = await finishExamWithFullStorage();
  await reload("/en/test/exam");
  expect(page()).toContain("Question 6 of 33");
  expect(page()).toContain("Answered: 5 of 33");

  full.mockRestore();
  answer(questionIds[5], false);
  press("Finish exam");
  press("Finish and see the result");
  await screen.findByRole("heading", { level: 1, name: "Your results" });
  expect(saved().attempts).toMatchObject([{ questionIds, score: 5 }]);
  expect(Object.keys(saved().results)).toHaveLength(6);
});
