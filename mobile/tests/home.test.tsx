import { act } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen } from "expo-router/testing-library";
import { AccessibilityInfo, ScrollView, View } from "react-native";
import questions from "../../content/citizenship/questions.json";
import { closeOldSession, startCardSession } from "../../src/b1/card-session";
import { MIXED } from "../../src/b1/card";
import { ALL_CARDS } from "../../src/b1/decks";
import { tipProgress } from "../../src/b1/tip-progress";
import { findTip, TIPS } from "../../src/b1/tips";
import { closePracticeSession } from "../../src/citizenship/practice-session";
import { CARD_IDS, FACTS, questionTotal } from "../../src/content-facts";
import { setLanguage } from "../../src/i18n";
import { addDays, localDay, weekOf } from "../../src/lib/day";
import { updateProgress, type Progress, type RunningExam } from "../../src/progress";
import { emptyProgress } from "../../src/progress/progress";
import { BoxHeading } from "../src/components/box-heading";
import { createFakeStorage } from "./fake-storage";
import { button, doubleTap, press, textsOf, wait } from "./taps";

const mockStorage = createFakeStorage();
// A getter, because the imports above need it before it is there.
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  get default() {
    return mockStorage;
  },
}));

jest.mock("react-native/Libraries/Modal/Modal", () => jest.requireActual("./modal"));

const KEY = "deutschpass.progress";
const MINUTE = 60_000;
const focus = jest.spyOn(AccessibilityInfo, "sendAccessibilityEvent");

let app: ReturnType<typeof renderRouter>;

beforeAll(() => jest.useFakeTimers({ doNotFake: ["setImmediate"] }));
afterAll(() => jest.useRealTimers());

beforeEach(() => {
  closePracticeSession();
  startCardSession("none", []); // over, so it closes
  closeOldSession();
  setLanguage("en");
  focus.mockReset();
});

/** Opens the app with this progress on the phone. */
async function open(progress: object = {}) {
  mockStorage.saved.delete(KEY);
  updateProgress((current) => current); // forgets what the test before had in memory
  mockStorage.saved.set(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
  updateProgress((current) => current);
  app = renderRouter("./app", { initialUrl: "/" });
  await app;
  // For "firstTap": renderRouter starts this clock again at 0 each time, a phone does not.
  jest.spyOn(performance, "now").mockImplementation(() => Date.now());
  await wait(); // after the last tap of the test before
}

const heading = (name: string | RegExp) => screen.getByRole("heading", { name });
const today = () => localDay(Date.now());
const go = (path: string) => act(() => router.navigate(path as "/"));
const back = () => act(() => router.back());
const right = { correct: 1, wrong: 0, streak: 1 };
const wrong: typeof right = { correct: 0, wrong: 1, streak: 0 };
const allCards = (due: string) =>
  Object.fromEntries(ALL_CARDS.map(({ id }) => [id, { box: 2 as const, due }]));
const general = questions.filter(({ scope }) => scope === "general");
const allAnswered = (result: typeof right) =>
  Object.fromEntries(general.map(({ id }, index) => [id, index === 0 ? result : right]));
const exam = (minutesAgo: number): RunningExam => ({
  startedAt: Date.now() - minutesAgo * MINUTE,
  state: "be",
  questionIds: [
    ...general.slice(0, 30),
    ...questions.filter(({ state }) => state === "be").slice(0, 3),
  ].map(({ id }) => id),
  answers: Array(33).fill(null),
  flagged: [],
  position: 6,
});

describe("a new user", () => {
  const first = FACTS.firstQuestion;
  const answer = (index: number) => button(first.answers[index].de);

  test("what the app is, both sections, and a question", async () => {
    await open();
    heading("Prepare for German citizenship in English");
    screen.getByText("Free. No sign-up needed.");
    button(/^Citizenship test Official questions/);
    button(/^German B1 Learn words/);
    heading("Try a question");
    expect(heading(first.text.de).props.accessibilityLanguage).toBe("de");
    expect(screen.queryByText("What would you like to do next?")).toBeNull();
  });

  test("a saved state or bookmark alone does not make a returning user", async () => {
    await open({ state: "be", bookmarks: ["gen-001"] });
    heading("Try a question");
  });

  test("the answer is final and shows the solution, but is not saved", async () => {
    await open();
    const before = mockStorage.saved.get(KEY);
    const other = (first.correctIndex + 1) % 4;
    await press(answer(other));
    expect(screen.queryByRole("button", { name: first.answers[first.correctIndex].de })).toBeNull();
    screen.getByText("Your answer is wrong.");
    expect(textsOf(focus.mock.calls)).toEqual(["Your answer is wrong."]);
    heading("What would you like to do next?");
    expect(mockStorage.saved.get(KEY)).toBe(before);

    await press(button("Prepare for the citizenship test"));
    expect(app.getPathname()).toBe("/test");
    screen.getByText(`Answered: 0 of ${questionTotal(null)} questions`);
    await back();
    expect(app.getPathname()).toBe("/");
    screen.getByText("Your answer is wrong."); // nothing has moved
    await press(button("Prepare for German B1"));
    expect(app.getPathname()).toBe("/b1");
  });

  test.each([
    ["all fits: down to the end of the buttons", 1100, 1016], // 1500 + 16 - 500
    ["it does not fit: the result is at the top", 900, 884],
  ])("after the answer, the ways to go on come into view, %s", async (_name, resultAt, y) => {
    const scroll = ScrollView.prototype as unknown as Record<string, jest.Mock>;
    const screenHeight = { measure: (then: (...numbers: number[]) => void) => then(0, 0, 320, 500) };
    scroll.getNativeScrollRef.mockReturnValue(screenHeight);
    jest.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(true);
    // All mocks of React Native share this function. Only the last parts of the box count.
    const measureLayout = jest.mocked(View.prototype.measureLayout);
    measureLayout.mockImplementation(function (this: View, _to, then) {
      const { children } = this.props as { children?: unknown };
      if (/^Your answer is/.test(String(children))) then(0, resultAt, 320, 24);
      const first = Array.isArray(children) ? (children[0] as { type?: unknown } | null) : null;
      if (first?.type === BoxHeading) then(0, 1300, 320, 200);
    });

    await open();
    screen.getByTestId("screen").props.innerViewRef.current = {
      measure: (then: (...numbers: number[]) => void) => then(0, 0, 320, 2000),
    };
    scroll.scrollTo.mockClear();
    await press(answer(0));
    expect(scroll.scrollTo.mock.lastCall).toEqual([{ y, animated: false }]);
    measureLayout.mockReset();
  });

  test("after the first saved answer, the home screen changes", async () => {
    await open();
    await press(answer(first.correctIndex));
    await act(() => updateProgress((now) => ({ ...now, results: { "gen-001": right } })));
    screen.getByText("1 question answered, good start!");
    expect(screen.queryByText("Try a question")).toBeNull();
  });
});

describe("the next step", () => {
  type Step = [string, () => Partial<Progress>, string[], string, string];
  test.each<Step>([
    [
      "cards are due",
      () => ({ cards: allCards(today()), cardDay: null }),
      ["Your cards for today", `${CARD_IDS.length} cards: ${CARD_IDS.length} to repeat`],
      "Continue",
      "/mixed",
    ],
    [
      "only lessons are done",
      () => ({ tips: { [TIPS[0].slug]: today() } }),
      ["Your next mini lesson"],
      "Start the lesson",
      "/lesson/",
    ],
    [
      "questions are left",
      () => ({ results: { "gen-001": right } }),
      ["Where you left off", "1 question answered, good start!"],
      "Continue",
      "/practice",
    ],
    [
      "nothing is due, and no question is answered",
      () => ({ cards: allCards(addDays(today(), 2)) }),
      [`${questionTotal(null)} questions left`],
      "Start",
      "/practice",
    ],
    [
      "all is answered, one wrong",
      () => ({ results: allAnswered(wrong) }),
      ["You have answered all questions!"],
      "Review them",
      "/test/review",
    ],
    [
      "all is answered",
      () => ({ results: allAnswered(right) }),
      ["You have answered all questions!"],
      "Start",
      "/exam",
    ],
    [
      "an exam is running",
      () => ({ state: "be", exam: exam(10), cards: allCards(today()) }),
      ["Where you left off", "Question 7 of 33, 50 min left"],
      "Continue",
      "/exam",
    ],
  ])("%s", async (_name, progress, texts, name, path) => {
    await open(progress());
    for (const text of texts) screen.getByText(text);
    await doubleTap(
      () => screen.getByRole("button", { name, includeHiddenElements: true }),
      () => screen.getAllByRole("button", { name, includeHiddenElements: true })[0],
    );
    expect(app.getPathname().startsWith(path)).toBe(true);
    await back();
    expect(app.getPathname()).toBe(path === "/test/review" ? "/test" : "/");
  });

  test("cards start at once, and a running session goes on", async () => {
    await open({ cards: allCards(today()) });
    await press(button("Continue"));
    screen.getByText("0 / 40");
    await press(button("Show answer"));
    await press(button("Yes"));
    screen.getByText("1 / 40");
    await back();
    screen.getByText("Where you left off");
    await press(button("Continue"));
    screen.getByText("1 / 40");
  });

  test("questions start at once", async () => {
    await open({ results: { "gen-001": right } });
    await press(button("Continue"));
    screen.getByText(/^Question 1 of /);
  });

  test("a practice round of the mixed deck does not hide the due cards (D41)", async () => {
    await open({ cards: allCards(today()) });
    await act(() => startCardSession(MIXED, [CARD_IDS[0].id, CARD_IDS[1].id], true));
    await press(button("Continue"));
    screen.getByText("0 / 40");
  });

  test("the marks of a lesson are not shown as brackets", async () => {
    const tips = { [TIPS[0].slug]: today() };
    const { description } = tipProgress(tips).next!;
    const marked = jest.replaceProperty(description, "en", "With [zu] before the verb.");
    await open({ tips });
    screen.getByText("With zu before the verb.");
    marked.restore();
  });

  test("an exam ends by time while the home screen is open", async () => {
    await open({ state: "be", exam: { ...exam(60), startedAt: Date.now() - 60 * MINUTE + 3000 } });
    screen.getByText("Question 7 of 33, 1 min left");
    await wait(4000);
    screen.getByText("Last: 0 / 33, goal 17");
  });
});

describe("the sections", () => {
  const progress = () => ({
    results: { "gen-001": right, "gen-002": wrong },
    cards: { [CARD_IDS[0].id]: { box: 2, due: addDays(today(), 1) } },
    cardDay: { day: today(), newCards: 10, streak: 1 },
  });

  test("their numbers", async () => {
    await open(progress());
    button(`Practice 2 / ${questionTotal(null)} questions`);
    button("Your mistakes 1 question");
    button("Exam simulation 33 questions, 60 min");
    button(`Vocabulary flashcards 1 / ${CARD_IDS.length} words`);
    button(`Mini lessons 0 / ${TIPS.length}`);
  });

  // With the first screen of the tab open, or others, or none of it.
  const states = [
    [],
    ["/test", "/b1"],
    ["/test", "/test/results", "/b1", "/b1/lessons"],
    ["/test", "/test/review"],
  ];
  const links: [RegExp, string, string][] = [
    [/^Practice /, "/practice", "/"],
    [/^Your mistakes/, "/test/review", "/test"],
    [/^Exam simulation/, "/exam", "/"],
    [/^Vocabulary/, "/b1", "/"],
    [/^Mini lessons/, "/b1/lessons", "/b1"],
  ];
  test.each(links.flatMap((link) => states.map((opened) => [...link, opened] as const)))(
    "%s opens %s, back leads to %s, with %j open before",
    async (name, path, below, opened) => {
      await open(progress());
      for (const screenPath of opened) await go(screenPath);
      await go("/");
      await press(button(name));
      expect(app.getPathname()).toBe(path);
      await back();
      expect(app.getPathname()).toBe(below);
      if (below === "/") return;
      await back();
      expect(app.getPathname()).toBe("/"); // one first screen, not two
    },
  );

  test.each([
    [0, "/test", "/test/results"],
    [1, "/b1", "/b1/lessons"],
  ])("the name of section %i opens its first screen %s", async (index, path, opened) => {
    await open(progress());
    await go(path);
    await go(opened);
    await go("/");
    // The first one is the section, the other one its tab.
    await press(screen.getAllByRole("button", { name: ["Citizenship test", "German B1"][index] })[0]);
    expect(app.getPathname()).toBe(path);
    await back();
    expect(app.getPathname()).toBe("/");
  });
});

test("an exam from here: after the results, back leads to the page of the test", async () => {
  await open({ state: "be", exam: exam(10) });
  await go("/test");
  await go("/test/review");
  await go("/");
  await press(button("Continue"));
  await press(button("Finish exam"));
  await press(button("Finish and see the result"));
  expect(app.getPathname()).toBe("/test/results");
  await back();
  expect(app.getPathname()).toBe("/test");
});

const long = (day: string) =>
  new Intl.DateTimeFormat("en", { weekday: "long", timeZone: "UTC" }).format(new Date(day));

test("practice from here: the review has only the page of the test below it", async () => {
  await open({ attempts: [{ ...exam(90), score: 20, durationSec: 600 }] });
  await go("/test");
  await go("/test/results");
  await go("/");
  await press(button("Start"));
  await press(button("End practice"));
  await press(button("Mistakes and bookmarks"));
  expect(app.getPathname()).toBe("/test/review");
  await back();
  expect(app.getPathname()).toBe("/test");
  await back();
  expect(app.getPathname()).toBe("/");
});

test("the week says which days are practiced", async () => {
  await open({ cardDay: { day: today(), newCards: 1, streak: 1 }, cards: allCards(today()) });
  for (const day of weekOf(today())) {
    screen.getByLabelText(`${long(day)}, ${day === today() ? "today, practiced" : "no cards or lessons"}`);
  }
  screen.getByLabelText(/1 day/);
});

test("no week without cards or lessons", async () => {
  await open({ results: { "gen-001": right } });
  expect(screen.queryByLabelText(new RegExp(long(today())))).toBeNull();
});

test("only progress of a newer version has a notice", async () => {
  await open({ version: 99 });
  screen.getByText(/saved by a newer version/);
  heading("Try a question");
});

test("TR: the lesson has its Turkish name", async () => {
  await open({ tips: { [TIPS[0].slug]: today() } });
  await act(() => setLanguage("tr"));
  await press(button("Derse başla"));
  const slug = app.getPathname().split("/")[2];
  heading(findTip(slug)!.title.tr);
});
