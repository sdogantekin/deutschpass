import { act, fireEvent, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import catalogJson from "../../content/citizenship/questions.json";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import progressV1 from "../fixtures/progress-v1.json";
import progressV2 from "../fixtures/progress-v2.json";
import { seededRandom } from "../fixtures/random";
import { DECKS, KEY, openTab, reload, saved, type Tab } from "./cards";

// Visits that cross the home page, the citizenship test, and the cards.

vi.mock("../../src/analytics");

const QUESTIONS_FILE = "../../content/citizenship/questions.json";

beforeEach(() => {
  localStorage.clear();
  vi.stubEnv("TZ", "Europe/Berlin");
  // The clock stands still until a test moves it. Timers are real.
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-23T14:30") });
  vi.spyOn(Math, "random").mockImplementation(seededRandom(1));
  // Not in jsdom.
  Element.prototype.scrollIntoView = vi.fn();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
});

afterEach(() => {
  vi.doUnmock(QUESTIONS_FILE);
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const h1 = (tab: Tab) => tab.main().querySelector("h1")?.textContent;
const h2 = (tab: Tab) => tab.main().querySelector("h2")?.textContent;
/** The dark box of the home page: label, name, text, button. */
const homeBox = (tab: Tab) =>
  [...tab.main().querySelector(".dark-box")!.children].map((part) => part.textContent);
const link = (tab: Tab, name: string | RegExp) =>
  within(tab.root).getByRole("link", { name });
const seesHeading = (tab: Tab, text: string | RegExp) =>
  waitFor(() => expect(h2(tab)).toMatch(text));

/** Opens a page and waits for its questions. */
async function open(tab: Tab, url: string) {
  await tab.goTo(url);
  await waitFor(() =>
    expect(tab.text()).not.toMatch(/Loading questions|Sorular yükleniyor/),
  );
}

/** After the first question: the page of the test, and from there into practice. */
async function toPractice(tab: Tab) {
  tab.click(link(tab, "Prepare for the citizenship test"));
  await waitFor(() => expect(h1(tab)).toBe("Citizenship test"));
  tab.click(link(tab, "Start practicing"));
  await waitFor(() => expect(h1(tab)).toBe("Practice"));
}

/** Answers the question on screen and returns its id. */
function answer(tab: Tab, correct: boolean): string {
  const article = tab.main().querySelector("article")!;
  const german = [...article.querySelectorAll(":is(h2, h3, li, label) [lang=de]")].map(
    (part) => part.textContent,
  );
  const [question, ...others] = catalogJson.filter(
    ({ text, answers }) =>
      [text, ...answers].every(({ de }, index) => de === german[index]),
  );
  expect(others).toEqual([]);
  const options = article.querySelectorAll("li button, input[type=radio]");
  tab.click(options[(question.correctIndex + (correct ? 0 : 1)) % 4]);
  return question.id;
}

/** Answers the questions of the running exam, from the one on screen on. */
function answerExam(tab: Tab, results: boolean[]) {
  for (const correct of results) {
    const { questionIds, position } = saved().exam!;
    const { correctIndex } = catalogJson.find(({ id }) => id === questionIds[position])!;
    const options = tab.main().querySelectorAll("article input[type=radio]");
    tab.click(options[(correctIndex + (correct ? 0 : 1)) % 4]);
    tab.press("Next");
  }
}

test("a new visitor: first question, practice, a state, an exam, cards, and the next day", async () => {
  let tab = await reload("/en");
  expect(answer(tab, false)).toBe("gen-006");
  expect(localStorage.getItem(KEY)).toBeNull(); // only to try (D53)
  await toPractice(tab);
  await seesHeading(tab, "Question 1 of 300");
  const second = answer(tab, true);

  // Another state has other questions, so the button starts a new practice.
  await open(tab, "/en/test");
  expect(tab.text()).toContain("1 of 300 questions");
  fireEvent.change(within(tab.root).getByRole("combobox"), { target: { value: "be" } });
  expect(tab.text()).toContain("1 of 310 questions");
  tab.click(link(tab, "Continue practicing"));
  await seesHeading(tab, "Question 1 of 309");
  tab.press("End practice");
  await open(tab, "/en");
  expect(homeBox(tab)[2]).toBe("1 question answered, good start!");

  // An exam: 17 correct, 10 wrong, 6 open.
  await open(tab, "/en/test/exam");
  tab.press("Start exam");
  const { questionIds } = saved().exam!;
  expect(new Set(questionIds).size).toBe(33);
  expect(questionIds.filter((id) => id.startsWith("gen-"))).toHaveLength(30);
  expect(questionIds.filter((id) => id.startsWith("be-"))).toHaveLength(3);
  answerExam(tab, [...Array(17).fill(true), ...Array(10).fill(false)]);
  await open(tab, "/en");
  expect(tab.text()).toContain("1 / 310 questions"); // a running exam does not count yet
  tab.click(link(tab, "Continue"));
  await seesHeading(tab, "Question 28 of 33");
  tab.press("Finish exam");
  tab.press("Finish and see the result");
  await waitFor(() => expect(tab.text()).toContain("Passed: 17 of 33 correct"));
  const answered = new Set([second, ...questionIds.slice(0, 27)]);
  expect(new Set(Object.keys(saved().results))).toEqual(answered);

  // The first cards.
  await open(tab, "/en/b1");
  tab.press("Start");
  await waitFor(() => expect(tab.router.state.location.pathname).toBe("/en/b1/mixed"));
  tab.rate(...Array(10).fill("again"), ...Array(10).fill("good"));
  expect(await tab.numbers()).toMatchObject({ streak: 1, practiced: 10, due: 0 });
  await open(tab, "/en");
  expect(homeBox(tab)[0]).toBe("You have finished today's cards!");
  const left = 310 - answered.size;
  tab.click(link(tab, "Continue"));
  await seesHeading(tab, `Question 1 of ${left}`);

  // The next day.
  const before = localStorage.getItem(KEY);
  vi.setSystemTime(new Date("2026-12-24T08:00"));
  tab = await reload("/en");
  expect(homeBox(tab)[2]).toBe("20 cards: 10 new words, 10 to repeat");
  expect(tab.text()).toContain(`${answered.size} / 310 questions`);
  expect(await tab.numbers()).toMatchObject({ streak: 1, keepStreak: true, due: 10 });
  await open(tab, "/en/test/practice");
  expect(h2(tab)).toBe("Choose your questions"); // nothing goes on by itself
  expect(localStorage.getItem(KEY)).toBe(before);
});

const PAGES = [
  "", "/test", "/test/practice", "/test/study", "/test/review", "/test/results",
  "/test/exam", "/b1", "/b1/mixed", `/b1/cards/${DECKS[0].id}`, "/about",
];

/** Opens every page in both languages. Each has a title, and no broken text. */
async function openAllPages(tab: Tab) {
  for (const url of ["en", "tr"].flatMap((language) => PAGES.map((page) => `/${language}${page}`))) {
    await open(tab, url);
    expect(h1(tab), url).toBeTruthy();
    const copy = tab.main().cloneNode(true) as Element;
    copy.querySelectorAll("article, [lang]").forEach((part) => part.remove());
    expect(copy.textContent, url).not.toMatch(/undefined|NaN|null|Invalid Date|\{\w+\}/);
  }
}

const NEW_FIELDS = { version: 4, cardsByDay: {}, tips: {} };

test("progress of version 1 shows on all pages, and an exam answer saves it as version 4", async () => {
  vi.setSystemTime(new Date("2026-12-23T19:10"));
  const raw = JSON.stringify(progressV1);
  localStorage.setItem(KEY, raw);
  const tab = await reload("/en");
  await openAllPages(tab);
  expect(localStorage.getItem(KEY)).toBe(raw);

  await open(tab, "/en");
  expect(homeBox(tab)[1]).toBe("Exam simulation");
  tab.click(link(tab, "Continue"));
  await seesHeading(tab, "Question 10 of 33");
  const [first] = tab.main().querySelectorAll("article input[type=radio]");
  tab.click(first);
  const answers = [...progressV1.exam.answers];
  answers[9] = 0;
  expect(saved()).toEqual({
    ...progressV1,
    ...NEW_FIELDS,
    exam: { ...progressV1.exam, answers },
    study: { scope: "general", positions: { general: 0, state: 0 } },
    cards: {},
    newCardLimit: 10,
    cardDay: null,
  });
  expect(localStorage.getItem(`${KEY}.backup`)).toBeNull();
});

test("progress of version 2 shows on all pages, and a practice answer saves it as version 4", async () => {
  vi.setSystemTime(new Date("2026-12-23T19:10"));
  const raw = JSON.stringify(progressV2);
  localStorage.setItem(KEY, raw);
  const tab = await reload("/en");
  await openAllPages(tab);
  expect(localStorage.getItem(KEY)).toBe(raw);

  await open(tab, "/en");
  expect(homeBox(tab)[0]).toBe("You have finished today's cards!");
  tab.click(link(tab, "Continue"));
  await seesHeading(tab, `Question 1 of ${310 - 32}`);
  const id = answer(tab, true);
  expect(progressV2.results).not.toHaveProperty(id);
  expect(saved()).toEqual({
    ...progressV2,
    ...NEW_FIELDS,
    results: { ...progressV2.results, [id]: { correct: 1, wrong: 0, streak: 1 } },
  });
  expect(localStorage.getItem(`${KEY}.backup`)).toBeNull();
});

/** Data in the right form, but with questions, cards, or days that do not fit. */
const FULL = { ...emptyProgress(), ...(progressV2 as object), ...NEW_FIELDS } as Progress;
const [attempt] = FULL.attempts;

test.each<[string, Partial<Record<keyof Progress, unknown>>, boolean]>([
  ["damaged results", { results: { "gen-001": { correct: -1 } } }, true],
  ["damaged attempts", { attempts: [{ ...attempt, answers: [] }] }, true],
  ["a damaged exam", { exam: { ...progressV1.exam, position: 33 } }, true],
  ["damaged days", { cardsByDay: { yesterday: 3 }, cardDay: 5 }, true],
  ["questions that no longer exist", {
    results: { ...FULL.results, "gen-999": { correct: 0, wrong: 1, streak: 0 } },
    bookmarks: ["gen-998"],
    attempts: [{ ...attempt, questionIds: attempt.questionIds.map((id) => `${id}x`) }],
    exam: { ...progressV1.exam, questionIds: progressV1.exam.questionIds.map((id) => `${id}x`) },
    study: { scope: "state", positions: { general: 5000, state: 5000 } },
  }, false],
  ["a card that no longer exists", { cards: { old: { box: 1, due: "2026-12-01" } } }, false],
  ["days after today", {
    cardDay: { day: "2026-12-30", newCards: 10, streak: 4 },
    cardsByDay: { "2026-12-30": 10 },
  }, false],
])("with %s, every page opens, and the next change keeps the rest", async (_, fields, isDamaged) => {
  vi.setSystemTime(new Date("2026-12-23T19:10"));
  const raw = JSON.stringify({ ...FULL, ...fields });
  localStorage.setItem(KEY, raw);
  const tab = await reload("/en");
  await openAllPages(tab);
  expect(localStorage.getItem(KEY)).toBe(raw);

  await open(tab, "/en/test");
  tab.click(link(tab, /^(Start|Continue) practicing$/));
  await seesHeading(tab, /^Question 1 of/);
  const id = answer(tab, true);
  const defaults = Object.fromEntries(
    Object.keys(fields).map((key) => [key, emptyProgress()[key as keyof Progress]]),
  );
  const kept = { ...FULL, ...(isDamaged ? defaults : fields) } as Progress;
  expect(kept.results).not.toHaveProperty(id);
  expect(saved()).toEqual({
    ...kept,
    results: { ...kept.results, [id]: { correct: 1, wrong: 0, streak: 1 } },
  });
  expect(localStorage.getItem(`${KEY}.backup`)).toBe(isDamaged ? raw : null);
});

test("a hidden translation is hidden at every question, and shown again everywhere", async () => {
  /** The languages of the question and its answers, without the explanation. */
  const languages = (tab: Tab) => {
    const questions = [...tab.main().querySelectorAll("article")];
    expect(questions.length).toBeGreaterThan(0);
    return new Set(
      questions
        .flatMap((question) => [...question.querySelectorAll("[lang]")])
        .filter((part) => !part.closest("article section"))
        .map((part) => part.getAttribute("lang")),
    );
  };
  const openDetails = (tab: Tab) =>
    tab.main().querySelectorAll("li details").forEach((details) => {
      (details as HTMLDetailsElement).open = true;
      fireEvent(details, new Event("toggle")); // jsdom sends it later
    });
  async function expectEverywhere(tab: Tab, language: "en" | "tr", expected: string[]) {
    for (const page of ["/test/practice", "/test/study", "/test/exam", "/test/results", "/test/review"]) {
      await open(tab, `/${language}${page}`);
      openDetails(tab);
      expect(languages(tab), page).toEqual(new Set(expected));
    }
  }

  const tab = await reload("/en");
  expect(languages(tab)).toEqual(new Set(["de", "en"]));
  tab.press("Hide translation");
  expect(languages(tab)).toEqual(new Set(["de"]));
  answer(tab, false);
  expect(languages(tab)).toEqual(new Set(["de"]));
  await toPractice(tab);
  await seesHeading(tab, "Question 1 of 300");

  // One finished exam with mistakes for the results, and a new one that is running.
  await open(tab, "/en/test");
  fireEvent.change(within(tab.root).getByRole("combobox"), { target: { value: "be" } });
  tab.click(link(tab, "Start practicing"));
  await seesHeading(tab, "Question 1 of 310");
  await open(tab, "/en/test/exam");
  tab.press("Start exam");
  answerExam(tab, [false]);
  tab.press("Finish exam");
  tab.press("Finish and see the result");
  await waitFor(() => expect(h1(tab)).toBe("Your results"));
  await open(tab, "/en/test/exam");
  tab.press("Start exam");

  await expectEverywhere(tab, "en", ["de"]);
  await expectEverywhere(tab, "tr", ["de"]);
  await open(tab, "/tr/test/exam");
  tab.press("Çeviriyi göster");
  await expectEverywhere(tab, "tr", ["de", "tr"]);
  await expectEverywhere(tab, "en", ["de", "en"]);
});

test.each([
  ["Back and Forward start nothing", false],
  ["a language switch still starts once", true],
])("while the questions of a started practice load, %s", async (_, isSwitch) => {
  let finishLoading = () => {};
  const loaded = new Promise<void>((resolve) => (finishLoading = resolve));
  vi.doMock(QUESTIONS_FILE, async () => {
    await loaded;
    return { default: catalogJson };
  });
  const tab = await openTab("/en");
  answer(tab, true);
  await toPractice(tab);
  expect(h2(tab)).toBeUndefined(); // still loading
  if (isSwitch) {
    tab.click(link(tab, "TR Türkçe"));
    await waitFor(() => expect(h1(tab)).toBe("Alıştırma"));
  } else {
    await act(() => tab.router.navigate(-1));
    expect(h1(tab)).toBe("Citizenship test");
    await act(() => tab.router.navigate(1));
    expect(h1(tab)).toBe("Practice");
  }
  await act(async () => finishLoading());
  await seesHeading(tab, isSwitch ? /300/ : "Choose your questions");
  if (!isSwitch) return;

  // Only this once.
  tab.press("Alıştırmayı bitir");
  await tab.goTo("/tr/test");
  await tab.goTo("/tr/test/practice");
  await seesHeading(tab, /^(?!.*300)/);
});
