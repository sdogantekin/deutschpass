import { act } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen } from "expo-router/testing-library";
import Storage from "expo-sqlite/kv-store";
import { AccessibilityInfo, AppState, Dimensions, Linking, StyleSheet } from "react-native";
import questions from "../../content/citizenship/questions.json";
import { closeOldSession, startCardSession } from "../../src/b1/card-session";
import { DECKS } from "../../src/b1/decks";
import { gameWord } from "../../src/b1/game";
import { currentGame, guessLetter, startGame } from "../../src/b1/game-session";
import { answerTipExercise, nextTipExercise, startTipSession } from "../../src/b1/tip-session";
import { TIPS } from "../../src/b1/tips";
import { FACTS } from "../../src/content-facts";
import { setLanguage } from "../../src/i18n";
import { localDay } from "../../src/lib/day";
import { updateProgress, type Progress, type RunningExam } from "../../src/progress";
import { emptyProgress } from "../../src/progress/progress";
import { askAfterPractice, onReminderTap } from "../src/reminder";
import { phone } from "./fake-notifications";
import type { createFakeStorage } from "./fake-storage";
import { button, press, wait } from "./taps";

// Made in here, because the imports above already read it.
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  default: jest.requireActual("./fake-storage").createFakeStorage(),
}));
const mockStorage = Storage as unknown as ReturnType<typeof createFakeStorage>;

jest.mock("react-native/Libraries/Modal/Modal", () => jest.requireActual("./modal"));

// The system asks only once, so most tests here only look if this is the moment for it.
jest.mock("../src/reminder", () => ({
  ...jest.requireActual("../src/reminder"),
  askAfterPractice: jest.fn(),
}));
const moments = jest.mocked(askAfterPractice);

const KEY = "deutschpass.progress";
const deck = DECKS[0];
const tip = TIPS[0];

let app: ReturnType<typeof renderRouter>;

beforeAll(() => {
  jest.useFakeTimers({ doNotFake: ["setImmediate"], now: new Date("2027-01-04T12:00") });
  AppState.currentState = "active";
});
afterAll(() => jest.useRealTimers());

beforeEach(() => {
  startCardSession("none", []); // over, so it closes
  closeOldSession();
  setLanguage("en");
  moments.mockClear();
});

/** Opens the app with this progress on the phone. */
async function open(progress: Partial<Progress> = {}, initialUrl = "/") {
  mockStorage.saved.set(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
  updateProgress((current) => current); // reads the storage again
  app = renderRouter("./app", { initialUrl });
  await app;
  // For "firstTap": renderRouter starts this clock again at 0 each time, a phone does not.
  jest.spyOn(performance, "now").mockImplementation(() => Date.now());
  await wait(); // after the last tap of the test before
  await settle();
}

/** Until the last plan is done. */
async function settle() {
  for (let number = 0; number < 8; number++) await wait(250);
}

const today = () => localDay(Date.now());
const practicedToday = () => ({
  cards: { [deck.cards[5].id]: { box: 2 as const, due: "2027-01-06" } },
  cardsByDay: { [today()]: 1 },
});
const exam = (): RunningExam => ({
  startedAt: Date.now() - 60_000,
  state: "be",
  questionIds: [
    ...questions.filter(({ scope }) => scope === "general").slice(0, 30),
    ...questions.filter(({ state }) => state === "be").slice(0, 3),
  ].map(({ id }) => id),
  answers: Array(33).fill(null),
  flagged: [],
  position: 6,
});
const back = () => act(() => router.back());
const reminderSwitch = (name = "Daily reminder at 19:00") => screen.getByRole("switch", { name });
/** Opens the app again, after a visit to somewhere else. */
async function comeToFront() {
  await act(async () => {
    jest
      .mocked(AppState.addEventListener)
      .mock.calls.forEach(([event, listener]) => event === "change" && listener("active"));
  });
  await settle();
}
async function rate() {
  await press(button("Show answer"));
  await press(button("Yes"));
}

describe("the moment for the question of the system", () => {
  test("not at the start, also with practice of today", async () => {
    await open(practicedToday());
    await wait(10_000);
    expect(moments).not.toHaveBeenCalled();
  });

  test("not over a card, but after a look at the report", async () => {
    startCardSession(deck.id, [deck.cards[0].id, deck.cards[1].id]);
    await open({}, `/cards/${deck.id}`);
    await rate();
    await wait(10_000);
    expect(moments).not.toHaveBeenCalled();
    await rate();
    expect(moments).not.toHaveBeenCalled();
    await wait(1500);
    expect(moments).toHaveBeenCalledTimes(1);
  });

  test("not if the next cards start before it", async () => {
    startCardSession(deck.id, [deck.cards[0].id]);
    await open({}, `/cards/${deck.id}`);
    await rate();
    await wait(500);
    await act(() => startCardSession(deck.id, [deck.cards[1].id]));
    await wait(10_000);
    expect(moments).not.toHaveBeenCalled();
  });

  test("on going back from a running session, not before", async () => {
    await open();
    startCardSession(deck.id, [deck.cards[0].id, deck.cards[1].id]);
    await act(() => router.navigate(`/cards/${deck.id}`));
    await rate();
    await wait(10_000);
    expect(moments).not.toHaveBeenCalled();
    await back();
    await wait(1500);
    expect(moments).toHaveBeenCalledTimes(1);
  });

  test.each([
    ["another tab", () => router.navigate("/progress")],
    ["a screen in a tab", () => router.navigate("/b1/lessons")],
  ])("not if the user goes on to %s", async (_name, go) => {
    await open(practicedToday());
    await act(() => router.navigate("/practice"));
    await back();
    await act(go);
    await wait(10_000);
    expect(moments).not.toHaveBeenCalled();
  });

  test("with a screen reader, there is time to hear the result", async () => {
    const isReading = jest.mocked(AccessibilityInfo.isScreenReaderEnabled);
    isReading.mockResolvedValue(true);
    await open(practicedToday());
    await act(() => router.navigate("/practice"));
    await back();
    await wait(5900);
    expect(moments).not.toHaveBeenCalled();
    await wait(200);
    expect(moments).toHaveBeenCalledTimes(1);
    isReading.mockResolvedValue(false);
  });

  test("not if the user opens something else right after going back", async () => {
    await open(practicedToday());
    await act(() => router.navigate("/practice"));
    await back();
    await act(() => router.navigate("/practice"));
    await wait(10_000);
    expect(moments).not.toHaveBeenCalled();
  });

  test("after the result of a lesson", async () => {
    await open();
    await act(() => router.navigate(`/lesson/${tip.slug}`));
    await act(() => {
      startTipSession(tip.slug, tip.exercises.length);
      for (let number = 1; number < tip.exercises.length; number++) {
        answerTipExercise("");
        nextTipExercise();
      }
      answerTipExercise("");
    });
    await act(() => router.navigate(`/lesson/${tip.slug}/questions`));
    await wait(10_000);
    expect(moments).not.toHaveBeenCalled();
    await press(button("See the result"));
    await wait(1500);
    expect(moments).toHaveBeenCalledTimes(1);
  });
});

describe("the switch", () => {
  const openSettings = jest.spyOn(Linking, "openSettings").mockResolvedValue();

  test("off before the question, although the reminder is on by default", async () => {
    await open(practicedToday(), "/progress");
    expect(reminderSwitch()).not.toBeChecked();
    expect(reminderSwitch().props.accessibilityHint).toBeUndefined();
    expect(phone.questions).toBe(0);
  });

  test("the first practice: the system asks once, and the switch is on", async () => {
    moments.mockImplementation(jest.requireActual("../src/reminder").askAfterPractice);
    await open({}, "/progress");
    startCardSession(deck.id, [deck.cards[0].id]);
    await act(() => router.navigate(`/cards/${deck.id}`));
    await rate();
    await wait(1500);
    expect(phone.questions).toBe(1);
    expect(phone.times()[0]).toBe("2027-01-05 19:00");
    await back();
    await wait(1500);
    expect(phone.questions).toBe(1);
    expect(reminderSwitch()).toBeChecked();
  });

  test("off and on again", async () => {
    await open({}, "/progress");
    expect(phone.times()).toHaveLength(14);
    await press(reminderSwitch());
    await settle();
    expect(reminderSwitch()).not.toBeChecked();
    expect(phone.times()).toEqual([]);
    await press(reminderSwitch());
    await settle();
    expect(reminderSwitch()).toBeChecked();
    expect(phone.times()).toHaveLength(14);
    expect(openSettings).not.toHaveBeenCalled();
  });

  test("forbidden in the settings of the phone, and allowed there again", async () => {
    await open({}, "/progress");
    phone.status = "denied";
    phone.canAskAgain = false;
    await comeToFront();
    expect(reminderSwitch()).not.toBeChecked();
    expect(reminderSwitch().props.accessibilityHint).toBe("Opens the settings of your phone.");
    expect(phone.times()).toEqual([]);

    await press(reminderSwitch());
    await settle();
    expect(openSettings).toHaveBeenCalledTimes(1);
    expect(reminderSwitch()).not.toBeChecked();
    phone.status = "granted";
    await comeToFront();
    expect(reminderSwitch()).toBeChecked();
    expect(phone.times()).toHaveLength(14);
  });

  test("large enough to tap, and the largest text breaks no word", async () => {
    const window = Dimensions.get("window");
    await open({}, "/progress");
    await act(() => Dimensions.set({ window: { ...window, width: 430, fontScale: 3.571 } }));
    await act(() => setLanguage("tr"));
    const part = reminderSwitch("Her gün 19.00'da hatırlat");
    expect(StyleSheet.flatten(part.props.style).minHeight).toBe(48);
    const { fontSize } = StyleSheet.flatten(
      screen.getByText("Her gün 19.00'da hatırlat").props.style,
    );
    expect(fontSize).toBeLessThanOrEqual(39); // as the headings of the boxes
    await act(() => Dimensions.set({ window }));
  });
});

describe("the reminders follow", () => {
  test("the language", async () => {
    await open();
    expect(phone.scheduled[0].content.title).toBe("Time for a little practice?");
    await act(() => setLanguage("tr"));
    await settle();
    expect(phone.scheduled[0].content.title).toBe("Bugün biraz çalışalım mı?");
    expect(phone.scheduled).toHaveLength(14);
  });

  test("a loaded backup, and its undo", async () => {
    await open();
    expect(phone.times()[0]).toBe("2027-01-04 19:00");
    await act(() => updateProgress((now) => ({ ...now, ...practicedToday() })));
    await settle();
    expect(phone.times()[0]).toBe("2027-01-05 19:00");
    await act(() => updateProgress(emptyProgress));
    await settle();
    expect(phone.times()[0]).toBe("2027-01-04 19:00");
  });

  test("the day, when the app comes to the front", async () => {
    await open();
    jest.setSystemTime(new Date("2027-01-05T12:00"));
    await comeToFront();
    expect(phone.times()[0]).toBe("2027-01-05 19:00");
    expect(phone.times().at(-1)).toBe("2027-01-18 19:00");
  });
});

describe("old reminders in the list of the phone", () => {
  test("go when the app starts and when it comes to the front", async () => {
    phone.shown = 3;
    await open();
    expect(phone.shown).toBe(0);
    phone.shown = 1;
    await comeToFront();
    expect(phone.shown).toBe(0);
  });
});

describe("a tap on a reminder", () => {
  const tap = () => act(() => phone.tap());

  test("opens Home, and the running exam goes on", async () => {
    await open({ state: "be", exam: exam() }, "/test");
    await act(() => router.navigate("/exam"));
    await press(button("Finish exam")); // the dialog is open
    const before = mockStorage.saved.get(KEY);
    await tap();
    expect(app.getPathname()).toBe("/");
    expect(screen.queryByTestId("dialog")).toBeNull();
    expect(mockStorage.saved.get(KEY)).toBe(before);
    await press(button("Continue"));
    screen.getByText("Question 7 of 33");
    await back();
    expect(app.getPathname()).toBe("/");
    expect(router.canGoBack()).toBe(false); // one Home, not two
  });

  test("a running session goes on later", async () => {
    await open(practicedToday());
    await act(() => startCardSession(deck.id, [deck.cards[0].id, deck.cards[1].id]));
    await act(() => router.navigate(`/cards/${deck.id}`));
    await rate();
    await tap();
    expect(app.getPathname()).toBe("/");
    await act(() => router.navigate(`/cards/${deck.id}`));
    screen.getByText("1 / 2");
  });

  test.each(["/test/results", "/b1/lessons", "/progress", "/about"])("from %s", async (path) => {
    await open();
    await act(() => router.navigate(path as "/"));
    await tap();
    expect(app.getPathname()).toBe("/");
  });

  test("that starts the app opens Home, throws nothing, and does not count again", async () => {
    const listener = jest.fn();
    phone.tapped = {};
    onReminderTap(listener)();
    expect(listener).not.toHaveBeenCalled(); // the navigation is not ready then
    expect(phone.tapped).toBeNull();

    phone.tapped = {};
    phone.shown = 2;
    await open(practicedToday());
    expect(app.getPathname()).toBe("/");
    expect(phone.shown).toBe(0);
    expect(phone.tapped).toBeNull();
  });
});

test("a fault of the package: the app starts, and progress is saved", async () => {
  phone.isBroken = true;
  startCardSession(deck.id, [deck.cards[0].id]);
  await open({}, `/cards/${deck.id}`);
  await rate();
  await wait(1500);
  const saved = JSON.parse(mockStorage.saved.get(KEY)!) as Progress;
  expect(saved.cardsByDay).toEqual({ [today()]: 1 });
  phone.isBroken = false;
});

describe("practice that the progress does not know", () => {
  const isMarked = () =>
    JSON.parse(mockStorage.saved.get("deutschpass.reminder") ?? "{}").practicedOn === today();
  const MINUTE = 60_000;

  // Each test on a day of its own, because the mark of a day stays. Last in
  // this file, because the clock must not go back.
  beforeEach(() => {
    jest.setSystemTime(Date.now() + 24 * 60 * MINUTE);
    expect(isMarked()).toBe(false);
  });

  test("an answer in citizenship practice, and the moment is the summary", async () => {
    await open({ results: { "gen-001": { correct: 1, wrong: 0, streak: 1 } } });
    await press(button("Continue"));
    const asked = questions.find(({ text }) => screen.queryByRole("heading", { name: text.de }))!;
    expect(isMarked()).toBe(false);
    expect(phone.times()[0]).toContain(today());
    await press(button(asked.answers[0].de));
    expect(isMarked()).toBe(true);
    await settle();
    expect(phone.times()).toHaveLength(13); // without today
    await wait(10_000);
    expect(moments).not.toHaveBeenCalled();
    await press(button("End practice"));
    await wait(1500);
    expect(moments).toHaveBeenCalledTimes(1);
  });

  test("a finished exam, and the moment is its result", async () => {
    await open({ state: "be", exam: exam() });
    await press(button("Continue"));
    await press(button("Finish exam"));
    await wait(10_000);
    expect(isMarked()).toBe(false);
    expect(moments).not.toHaveBeenCalled();
    await press(button("Finish and see the result"));
    expect(app.getPathname()).toBe("/test/results");
    expect(isMarked()).toBe(true);
    await wait(1500);
    expect(moments).toHaveBeenCalledTimes(1);
  });

  test("an exam that ends by time", async () => {
    await open({ state: "be", exam: { ...exam(), startedAt: Date.now() - 60 * MINUTE + 3000 } });
    expect(isMarked()).toBe(false);
    await wait(4000);
    expect(isMarked()).toBe(true);
  });

  test("a canceled exam does not count", async () => {
    await open({ state: "be", exam: exam() }, "/exam");
    await press(button("Cancel exam"));
    await press(screen.getAllByRole("button", { name: /cancel/i }).at(-1)!);
    expect((JSON.parse(mockStorage.saved.get(KEY)!) as Progress).exam).toBeNull();
    expect(isMarked()).toBe(false);
  });

  test("a repeated lesson", async () => {
    const { slug, exercises } = TIPS.find((one) => one.exercises.at(-1)!.kind === "reply")!;
    await open({ tips: { [slug]: "2026-12-01" } });
    await act(() => router.navigate(`/lesson/${slug}`));
    await act(() => {
      startTipSession(slug, exercises.length);
      for (let number = 1; number < exercises.length; number++) {
        answerTipExercise("");
        nextTipExercise();
      }
    });
    await act(() => router.navigate(`/lesson/${slug}/questions`));
    expect(isMarked()).toBe(false);
    await press(button((exercises.at(-1) as { answer: string }).answer));
    expect(isMarked()).toBe(true);
  });

  test("a finished word game, and the moment is its result", async () => {
    await open({}, "/game");
    await act(() => startGame(deck.cards.filter(({ de }) => gameWord(de)).slice(0, 2)));
    for (const isLast of [false, true]) {
      const { cards, position } = currentGame()!;
      const word = gameWord(cards[position].de)!.toLowerCase();
      await act(() => [...new Set(word)].forEach((letter) => guessLetter(letter)));
      expect(isMarked()).toBe(false);
      await press(button(isLast ? "See the result" : "Next"));
    }
    expect(isMarked()).toBe(true);
    await wait(1500);
    expect(moments).toHaveBeenCalledTimes(1);
  });

  test("reading, the first question on Home, and a loaded backup do not count", async () => {
    await open();
    await press(button(FACTS.firstQuestion.answers[0].de));
    await act(() => router.navigate("/study"));
    await press(button("Next"));
    await act(() =>
      updateProgress((now) => ({
        ...now,
        results: { "gen-001": { correct: 1, wrong: 0, streak: 1 } },
      })),
    );
    await wait(1500);
    expect(isMarked()).toBe(false);
  });
});
