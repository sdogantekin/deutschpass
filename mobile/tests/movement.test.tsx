// First, because "expo-router/testing-library" replaces it by one without movements.
import { getAnimatedStyle } from "react-native-reanimated";
import { act, fireEvent } from "@testing-library/react-native";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { renderRouter, screen, within } from "expo-router/testing-library";
import { Platform } from "react-native";
import questions from "../../content/citizenship/questions.json";
import { startCardSession } from "../../src/b1/card-session";
import { ALL_CARDS, DECKS } from "../../src/b1/decks";
import { capital, gameWord, LETTERS } from "../../src/b1/game";
import { closeFinishedGame, startGame } from "../../src/b1/game-session";
import { optionsOf } from "../../src/b1/tip-answer";
import { TIPS } from "../../src/b1/tips";
import { startPracticeSession } from "../../src/citizenship/practice-session";
import type { Question } from "../../src/citizenship/question";
import { FACTS } from "../../src/content-facts";
import { setLanguage } from "../../src/i18n";
import { addDays, localDay } from "../../src/lib/day";
import { updateProgress, type ExamAttempt, type Progress, type RunningExam } from "../../src/progress";
import { emptyProgress } from "../../src/progress/progress";
import { vibrate } from "../src/haptics";
import { createFakeStorage } from "./fake-storage";
import { CLOSING_MS } from "./modal";
import { button, press, radio, wait } from "./taps";

const mockStorage = createFakeStorage();
// A getter, because the imports above need it before it is there.
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  get default() {
    return mockStorage;
  },
}));
jest.mock("expo-haptics", () => ({
  ...jest.requireActual("expo-haptics"),
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
  selectionAsync: jest.fn(),
  performAndroidHapticsAsync: jest.fn(),
}));
const mockPhone = { isMotionReduced: false, isScreenReaderOn: false };
jest.mock("../src/reduced-motion", () => ({ isMotionReduced: () => mockPhone.isMotionReduced }));
jest.mock("../src/screen-reader", () => ({ isScreenReaderOn: () => mockPhone.isScreenReaderOn }));
jest.mock("react-native/Libraries/Modal/Modal", () => jest.requireActual("./modal"));
jest.mock("react-native-reanimated", () => jest.requireActual("react-native-reanimated"));

const KEY = "deutschpass.progress";
const DAY_MS = 86_400_000;
const catalog = questions as Question[];
const general = catalog.slice(0, 3);
const examIds = [
  ...catalog.slice(0, 30),
  ...catalog.filter(({ state }) => state === "be").slice(0, 3),
].map(({ id }) => id);
const byId = (id: string) => catalog.find((question) => question.id === id)!;
const hidden = { includeHiddenElements: true };

/** What the phone did, in order. */
const felt: string[] = [];
const today = () => localDay(Date.now());

beforeAll(() => jest.useFakeTimers({ doNotFake: ["setImmediate"] }));
afterAll(() => jest.useRealTimers());

beforeEach(() => {
  // Another day each time, because the app remembers the streak of a day.
  jest.setSystemTime(Date.now() + 2 * DAY_MS);
  mockPhone.isMotionReduced = false;
  mockPhone.isScreenReaderOn = false;
  felt.length = 0;
  const feel = (type: string) => {
    felt.push(type);
    return Promise.resolve();
  };
  jest.mocked(Haptics.impactAsync).mockReset().mockImplementation(feel as never);
  jest.mocked(Haptics.notificationAsync).mockReset().mockImplementation(feel as never);
  jest.mocked(Haptics.selectionAsync).mockReset().mockImplementation(() => feel("tick"));
  jest.mocked(Haptics.performAndroidHapticsAsync).mockReset().mockImplementation(feel);
  setLanguage("en");
});

const RIGHT = "medium";
const WRONG = "error";
const SUCCESS = "success";

async function open(initialUrl: string, progress: Partial<Progress> = {}) {
  mockStorage.saved.delete(KEY);
  updateProgress((current) => current); // forgets what the test before had in memory
  mockStorage.saved.set(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
  updateProgress((current) => current);
  await renderRouter("./app", { initialUrl });
  // For "firstTap": renderRouter starts this clock again at 0 each time, a phone does not.
  jest.spyOn(performance, "now").mockImplementation(() => Date.now());
  // The movements need the same clock.
  global.requestAnimationFrame = (step) => Number(setTimeout(() => step(Date.now()), 16));
  global.cancelAnimationFrame = (id) => clearTimeout(id);
  await wait(600); // a bar or a question has long come to rest
}

const tap = (element: Parameters<typeof fireEvent.press>[0]) => act(() => fireEvent.press(element));
const style = (testID: string, index = 0) =>
  getAnimatedStyle(screen.getAllByTestId(testID, hidden).at(index)!) as {
    width: string;
    height: number;
    opacity: number;
    transform: { translateX?: number; translateY?: number; scale?: number }[];
  };
const slid = () => style("slide").transform[0].translateX!;
const bar = (index = 0) => parseFloat(style("bar-value", index).width);

const choose = (question: Question, isRight: boolean) => {
  const index = isRight ? question.correctIndex : (question.correctIndex + 1) % 4;
  return button(question.answers[index].de);
};

const startPractice = () =>
  startPracticeSession(
    general.map(({ id }) => id),
    null,
  );

function running(right: number, minutesAgo = 1): RunningExam {
  return {
    startedAt: Date.now() - minutesAgo * 60_000,
    state: "be",
    questionIds: examIds,
    answers: examIds.map((id, index) => (index < right ? byId(id).correctIndex : null)),
    flagged: [],
    position: 0,
  };
}

const attempt = (score: number): ExamAttempt => ({
  startedAt: Date.now() - DAY_MS,
  state: "be",
  questionIds: examIds,
  answers: Array(33).fill(0),
  score,
  durationSec: 600,
});

describe("vibration", () => {
  test("practice: right and wrong feel different, once each, and a shown answer does nothing", async () => {
    startPractice();
    await open("/practice");
    const first = choose(general[0], true);
    const other = choose(general[0], false);
    await tap(first);
    await tap(other); // the second tap of a double tap
    expect(felt).toEqual([RIGHT]);
    await wait();
    await press(button("Next"));
    await press(choose(general[1], false));
    expect(felt).toEqual([RIGHT, WRONG]);
    await press(button("Previous"));
    await press(button("Next"));
    expect(felt).toHaveLength(2);
  });

  test.each([
    [true, RIGHT],
    [false, WRONG],
  ])("the question on Home, right: %s", async (isRight, kind) => {
    await open("/");
    await press(choose(FACTS.firstQuestion, isRight));
    expect(felt).toEqual([kind]);
  });

  test("the exam: the same tick for every choice, none for the same one again", async () => {
    await open("/exam", { state: "be", exam: running(0) });
    const { answers, correctIndex } = byId(examIds[0]);
    for (const index of [correctIndex, (correctIndex + 1) % 4]) await press(radio(answers[index].de));
    expect(felt).toEqual(["tick", "tick"]);
    await press(radio(answers[(correctIndex + 1) % 4].de));
    expect(felt).toHaveLength(2);
  });

  test.each([
    [17, [SUCCESS]],
    [16, []],
  ])("an exam with %i right answers", async (score, kinds) => {
    await open("/exam", { state: "be", exam: running(score) });
    await press(button("Finish exam"));
    await press(
      within(screen.getByTestId("dialog")).getByRole("button", { name: "Finish and see the result" }),
    );
    await wait(CLOSING_MS + 2000);
    screen.getByText(`${score} of 33 correct`);
    expect(felt).toEqual(kinds);
  });

  test("an exam that ends by time does not vibrate, also if it is passed", async () => {
    await open("/exam", { state: "be", exam: running(20, 59) });
    await wait(61_000);
    await wait(2000);
    screen.getByText("20 of 33 correct");
    expect(felt).toEqual([]);
  });

  test("the word game: each letter, and the last one only once", async () => {
    const card = ALL_CARDS.find(({ de }) => gameWord(de))!;
    const letters = [...new Set(gameWord(card.de)!.toLowerCase())];
    const wrong = LETTERS.find((letter) => !letters.includes(letter))!;
    await open("/game");
    await act(() => startGame([card]));
    await press(button(capital(wrong)));
    for (const letter of letters) await press(button(capital(letter)));
    screen.getByText("Right!");
    expect(felt).toEqual([WRONG, ...letters.map(() => RIGHT)]);
    await press(button("See the result"));
    expect(felt).toHaveLength(1 + letters.length);
    await act(closeFinishedGame);
  });

  test("Android has its own, and an older phone another one", async () => {
    jest.replaceProperty(Platform, "OS", "android");
    for (const kind of ["right", "wrong", "success"] as const) await vibrate(kind);
    expect(felt).toEqual(["confirm", "reject", "confirm"]);
    felt.length = 0;
    jest.mocked(Haptics.performAndroidHapticsAsync).mockImplementation((type) => {
      if (type === "confirm" || type === "reject") return Promise.reject(new Error("Too old"));
      felt.push(type);
      return Promise.resolve();
    });
    for (const kind of ["right", "wrong"] as const) await vibrate(kind);
    expect(felt).toEqual(["context-click", "long-press"]);
    jest.replaceProperty(Platform, "OS", "ios");
  });
});

describe("the way to the next question", () => {
  test("from the right, back from the left, and the first one just stands there", async () => {
    startPractice();
    await open("/practice");
    expect(slid()).toBe(0);
    await tap(button("Next"));
    expect(slid()).toBeGreaterThan(40);
    screen.getByText("Question 2 of 3");
    await wait(250);
    expect(slid()).toBe(0);
    expect(style("slide").opacity).toBe(1);
    await wait();
    await tap(button("Previous"));
    expect(slid()).toBeLessThan(-40);
  });

  test("the exam too, also over several questions", async () => {
    await open("/exam", { state: "be", exam: { ...running(0), position: 5 } });
    expect(slid()).toBe(0);
    await press(button("All questions"));
    await tap(button("Question 2"));
    await wait(CLOSING_MS);
    await wait();
    screen.getByText("Question 2 of 33");
    await tap(button("Next"));
    expect(slid()).toBeGreaterThan(40);
  });

  test("quick taps while studying all count, and another list does not slide", async () => {
    await open("/study", { state: "be" });
    for (let count = 0; count < 5; count++) await tap(button("Next"));
    screen.getByText(/^Question 6 of 300/);
    await tap(radio(/^Questions about/));
    expect(slid()).toBe(0);
  });

  test("with reduced motion it stands at once, and still vibrates", async () => {
    mockPhone.isMotionReduced = true;
    startPractice();
    await open("/practice");
    await tap(choose(general[0], true));
    expect(felt).toEqual([RIGHT]);
    await wait();
    await tap(button("Next"));
    expect(slid()).toBe(0);
    expect(style("slide").opacity).toBe(1);
  });
});

/** A lesson that starts with a question with options. */
const tip = TIPS.find(({ exercises: [first] }) => first.kind === "gap")!;
const practicedToday = () => ({ cardsByDay: { [today()]: 1 } });

test("a lesson: the bar fills with the answer, and the next question comes without a jump of it", async () => {
  await open(`/lesson/${tip.slug}`);
  await press(button("Try 5 questions"));
  expect([slid(), bar()]).toEqual([0, 0]);
  const first = tip.exercises[0] as Extract<(typeof tip.exercises)[number], { kind: "gap" }>;
  await tap(button(optionsOf(first).find((option) => option !== first.answer)!));
  expect(felt).toEqual([WRONG]);
  await wait(100);
  expect(bar()).toBeGreaterThan(0);
  expect(bar()).toBeLessThan(20);
  await wait();
  expect(bar()).toBe(20);
  await tap(button("Next"));
  expect(bar()).toBe(20);
  expect(slid()).toBeGreaterThan(40);
});

describe("a number that counts up", () => {
  const OPENING = 500; // here, nothing says that the screen has come to rest
  const score = () => screen.getByLabelText("25 of 33 correct");

  test("the true value is its name from the start and stands there at the end, once", async () => {
    await open("/test", { state: "be", attempts: [attempt(25)] });
    await act(() => router.navigate("/test/results"));
    // Nobody takes the 0 for the result.
    expect(score()).toHaveTextContent("0 of 33 correct");
    expect(score()).toHaveStyle({ opacity: 0 });
    await wait(OPENING + 200);
    expect(score()).not.toHaveStyle({ opacity: 0 });
    expect(score()).not.toHaveTextContent("0 of 33 correct");
    expect(score()).not.toHaveTextContent("25 of 33 correct");
    await wait(400);
    expect(score()).toHaveTextContent("25 of 33 correct");

    await act(() => router.back());
    await act(() => router.navigate("/test/results"));
    expect(score()).toHaveTextContent("25 of 33 correct");
  });

  test("who leaves early finds the true value", async () => {
    await open("/test", { state: "be", attempts: [attempt(25)] });
    await act(() => router.navigate("/test/results"));
    await wait(OPENING + 200);
    await act(() => router.navigate("/practice"));
    await wait(50);
    expect(screen.getByLabelText("25 of 33 correct", hidden)).toHaveTextContent("25 of 33 correct");
    await act(() => router.back());
    expect(score()).toHaveTextContent("25 of 33 correct");
  });

  test("the summary of a practice", async () => {
    startPractice();
    await open("/practice");
    await press(choose(general[0], true));
    await press(button("End practice"));
    await wait(1000);
    expect(screen.getAllByText("1")).toHaveLength(1);
    expect(screen.getAllByText("2")).toHaveLength(1);
  });

  test.each(["isMotionReduced", "isScreenReaderOn"] as const)("at once with %s", async (key) => {
    mockPhone[key] = true;
    await open("/test", { state: "be", attempts: [attempt(25)] });
    await act(() => router.navigate("/test/results"));
    expect(screen.getByText("25 of 33 correct")).not.toHaveStyle({ opacity: 0 });
  });
});

describe("the exam chart", () => {
  const sunk = () => style("exam-bar").transform[0].translateY!;

  test("stands at once with reduced motion", async () => {
    mockPhone.isMotionReduced = true;
    await open("/progress", { state: "be", attempts: [attempt(25)] });
    expect(sunk()).toBe(0);
  });

  test("rises once", async () => {
    await open("/", { state: "be", attempts: [attempt(25)] });
    await act(() => router.navigate("/progress"));
    expect(sunk()).toBeGreaterThan(100);
    await wait(900);
    expect(sunk()).toBe(0);
    await screen.unmount();
    await open("/", { state: "be", attempts: [attempt(25)] });
    await act(() => router.navigate("/progress"));
    expect(sunk()).toBe(0);
  });
});

describe("the streak", () => {
  const deck = DECKS[0];
  const yesterday = () => ({ cardsByDay: { [addDays(today(), -1)]: 3 } });
  const moment = () => screen.queryByTestId("streak-moment", hidden);

  async function practiceCard(index = 0) {
    await act(() => startCardSession(deck.id, [deck.cards[index].id]));
    await act(() => router.navigate(`/cards/${deck.id}`));
    await wait();
    await press(button("Show answer"));
    await press(button("Yes"));
  }

  test("after the first cards of the day, the flame fills in, once", async () => {
    await open("/b1", yesterday());
    await practiceCard();
    expect(moment()).not.toBeNull();
    within(moment()!).getByLabelText("You practiced 2 days in a row");
    await wait(1000);
    expect(style("flame").height).toBe(24);
    expect(style("today").transform[0].scale).toBe(1);
    expect(felt.filter((kind) => kind === SUCCESS)).toHaveLength(1);

    await act(() => router.back());
    await practiceCard(1);
    screen.getByText("Session finished");
    expect(moment()).toBeNull();
    expect(felt.filter((kind) => kind === SUCCESS)).toHaveLength(1);
  });

  test("it starts empty", async () => {
    await open("/b1", yesterday());
    await act(() => startCardSession(deck.id, [deck.cards[0].id]));
    await act(() => router.navigate(`/cards/${deck.id}`));
    await wait();
    await press(button("Show answer"));
    await tap(button("Yes"));
    await wait(300); // the card is away
    expect(style("flame").height).toBe(0);
    expect(bar(-1)).toBeLessThan(100 / deck.cards.length); // the bar of the result fills too
  });

  test("not if the day already counted when the app started", async () => {
    await open("/b1", practicedToday());
    await practiceCard();
    screen.getByText("Session finished");
    expect(moment()).toBeNull();
    expect(felt).not.toContain(SUCCESS);
  });

  test("full at once with reduced motion, and the vibration stays", async () => {
    mockPhone.isMotionReduced = true;
    await open("/b1", yesterday());
    await practiceCard();
    expect(style("flame").height).toBe(24);
    expect(felt).toContain(SUCCESS);
  });

  test("a lesson counts too, whatever was right", async () => {
    await open(`/lesson/${tip.slug}`);
    expect(moment()).toBeNull();
    await act(() => updateProgress((progress) => ({ ...progress, tips: { [tip.slug]: today() } })));
    const { startTipSession, answerTipExercise, nextTipExercise } = jest.requireActual<
      typeof import("../../src/b1/tip-session")
    >("../../src/b1/tip-session");
    await act(() => startTipSession(tip.slug, tip.exercises.length));
    await act(() => router.navigate(`/lesson/${tip.slug}/questions`));
    await act(() => {
      for (let count = 0; count < tip.exercises.length; count++) {
        answerTipExercise("x");
        nextTipExercise();
      }
    });
    await wait(1000);
    within(moment()!).getByLabelText("You practiced on 1 day");
    screen.getByText("0 / 5 right");
  });
});
