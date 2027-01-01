import { act, fireEvent, userEvent } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen, within } from "expo-router/testing-library";
import { AccessibilityInfo, AppState, Dimensions, Platform } from "react-native";
import questions from "../../content/citizenship/questions.json";
import {
  closePracticeSession,
  endPracticeSession,
  startPracticeSession,
} from "../../src/citizenship/practice-session";
import type { Question } from "../../src/citizenship/question";
import { celebrate } from "../../src/lib/celebration";
import { updateProgress, type ExamAttempt, type Progress, type RunningExam } from "../../src/progress";
import { emptyProgress } from "../../src/progress/progress";
import { createFakeStorage } from "./fake-storage";
import { CLOSING_MS } from "./modal";
import { button, doubleTap, press, radio, textsOf, wait } from "./taps";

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
const catalog = questions as Question[];
const byId = (id: string) => catalog.find((question) => question.id === id)!;
const examIds = [
  ...catalog.slice(0, 30),
  ...catalog.filter(({ state }) => state === "be").slice(0, 3),
].map(({ id }) => id);

const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions");
const spoken = () => announce.mock.calls.map(([text]) => text);
const focus = jest.spyOn(AccessibilityInfo, "sendAccessibilityEvent");
const appState = jest.spyOn(AppState, "addEventListener");
let app: ReturnType<typeof renderRouter>;

beforeAll(() => jest.useFakeTimers({ doNotFake: ["setImmediate"] }));
afterAll(() => jest.useRealTimers());
beforeEach(() => {
  announce.mockReset();
  focus.mockReset();
  appState.mockClear();
});

const stored = () => JSON.parse(mockStorage.saved.get(KEY)!) as Progress;

/** Starts the app with this on the phone and nothing in memory. */
async function open(progress: Partial<Progress>, initialUrl = "/test") {
  mockStorage.saved.delete(KEY);
  updateProgress((current) => current); // forgets what the test before had in memory
  mockStorage.saved.set(KEY, JSON.stringify({ ...emptyProgress(), state: "be", ...progress }));
  updateProgress((current) => current);
  app = renderRouter("./app", { initialUrl });
  await app;
  // renderRouter starts this clock again at 0 each time, a phone does not.
  jest.spyOn(performance, "now").mockImplementation(() => Date.now());
  await wait();
}

/** An exam with the first answers right and then some wrong ones. */
function running(right: number, wrong: number, minutesAgo = 1): RunningExam {
  return {
    startedAt: Date.now() - minutesAgo * MINUTE,
    state: "be",
    questionIds: examIds,
    answers: examIds.map((id, index) => {
      const { correctIndex } = byId(id);
      if (index < right) return correctIndex;
      return index < right + wrong ? (correctIndex + 1) % 4 : null;
    }),
    flagged: [],
    position: 0,
  };
}

const flag = () => screen.getByRole("checkbox", { name: /^Flag this question/ });
const dialog = () => within(screen.getByTestId("dialog"));
const confirm = () => dialog().getByRole("button", { name: "Finish and see the result" });
const mainButtons = () => within(screen.getByTestId("bar")).getAllByRole("button");
/** The value beside a name on the results. */
const value = (name: string) => screen.getAllByText(name)[0].parent;

test("a new exam: state, facts, 33 questions with 3 of the state, and only one start", async () => {
  await open({ state: null }, "/exam");
  screen.getByText("60 minutes. The time keeps running if you close the app.");
  screen.getByText("Choose your state to start.");
  expect(screen.queryByRole("button", { name: "Start exam" })).toBeNull();
  await press(button("Choose your state"));
  await press(radio("Berlin"));

  await doubleTap(
    () => button("Start exam"),
    () => button("Next"),
  );
  screen.getByText("Question 1 of 33");
  const { questionIds, answers } = stored().exam!;
  expect(new Set(questionIds).size).toBe(33);
  expect(questionIds.filter((id) => id.startsWith("gen-"))).toHaveLength(30);
  expect(questionIds.filter((id) => id.startsWith("be-"))).toHaveLength(3);
  expect(answers).toEqual(Array(33).fill(null));
});

test("answers can be changed, are saved at once, and say nothing about the solution", async () => {
  await open({ exam: running(0, 0) }, "/exam");
  const { answers, text } = byId(examIds[0]);
  // The translation is in the bar, but saving is not offered here.
  expect(screen.getAllByRole("checkbox")).toHaveLength(2);
  await press(screen.getByRole("checkbox", { name: "Translation of the questions" }));
  expect(screen.queryByText(text.en!)).toBeNull();
  await press(radio(answers[1].de));
  await press(radio(answers[2].de));
  expect(radio(answers[2].de)).toBeChecked();
  expect(radio(answers[1].de)).not.toBeChecked();
  expect(stored().exam!.answers[0]).toBe(2);
  expect(stored().results).toEqual({});
  for (const word of ["Correct answer", "Explanation", "Your answer is wrong"]) {
    expect(screen.queryByText(word)).toBeNull();
  }

  await press(flag());
  expect(stored().exam!.flagged).toEqual([examIds[0]]);

  // The second tap neither answers the next question nor skips it.
  await doubleTap(
    () => button("Next"),
    () => screen.getAllByRole("radio")[0],
  );
  screen.getByText("Question 2 of 33");
  expect(stored().exam!.answers[1]).toBeNull();

  await press(button("All questions"));
  screen.getByText("Answered: 1 of 33");
  button("Question 2, Current question");
  await doubleTap(
    () => button("Question 1, Answered, Flagged"),
    () => screen.getAllByRole("radio")[0],
  );
  expect(screen.queryByTestId("sheet")).toBeNull();
  screen.getByRole("heading", { name: text.de });
  expect(stored().exam!.answers[0]).toBe(2);
});

test.each([
  [17, "Passed"],
  [16, "Not passed this time"],
])("%i right answers: %s", async (score, result) => {
  await open({ exam: { ...running(score, 5), flagged: [examIds[0]] } });
  await press(button(/^Exam simulation/));
  await press(button("Finish exam"));
  dialog().getByText(`Not answered: ${33 - score - 5}. These questions count as wrong.`);
  dialog().getByText("Flagged questions: 1.");
  await press(dialog().getByRole("button", { name: "Continue exam" }));
  expect(stored().exam).not.toBeNull();

  await press(button("Finish exam"));
  // Two taps before anything is drawn.
  const tap = { stopPropagation() {}, nativeEvent: {} };
  const { onClick } = confirm().props;
  await act(() => {
    onClick(tap);
    onClick(tap);
  });
  await wait();

  expect(app.getPathname()).toBe("/test/results");
  expect(stored().attempts).toHaveLength(1);
  expect(stored().attempts[0].score).toBe(score);
  expect(stored().exam).toBeNull();
  screen.getByRole("heading", { name: result });
  await wait(1500); // the number has counted up
  screen.getByText(`${score} of 33 correct`);
  expect(value("Wrong answers")).toHaveTextContent("Wrong answers5");
  expect(value("Not answered")).toHaveTextContent(`Not answered${33 - score - 5}`);
  expect(screen.queryAllByTestId("confetti", { includeHiddenElements: true })).toHaveLength(
    score === 17 ? 1 : 0,
  );
  expect(spoken()).toEqual([`${result}. ${score} of 33 correct`]);

  // Never back into the finished exam.
  expect(JSON.stringify(app.getRouterState())).not.toContain('"name":"exam"');
  await act(() => router.back());
  expect(app.getPathname()).toBe("/test");
  screen.getByText("Detailed results");
  expect(screen.queryByText("You have an exam in progress.")).toBeNull();
});

const otherAnswer = () => {
  const { answers, correctIndex } = byId(examIds[0]);
  return radio(answers[(correctIndex + 1) % 4].de);
};

describe("a double tap on a button that asks", () => {
  test.each([
    ["Finish exam", "Finish and see the result"],
    ["Cancel exam", "Cancel and delete"],
  ])("%s: does not answer the question too", async (name, answer) => {
    const exam = running(3, 0);
    await open({ exam }, "/exam");
    await doubleTap(
      () => button(name),
      () => dialog().getByRole("button", { name: answer }),
    );
    expect(stored()).toMatchObject({ exam, attempts: [] });
    dialog().getByRole("button", { name: answer });
  });

  test.each([
    ["Finish exam", "Continue exam", otherAnswer],
    ["All questions", "Close", otherAnswer],
    ["All questions", "Close", () => flag()],
  ])("%s, %s: does not change the exam below", async (name, close, below) => {
    const exam = running(1, 0);
    await open({ exam }, "/exam");
    await press(button(name));
    await doubleTap(() => button(close), below);
    expect(screen.queryByTestId(/dialog|sheet/)).toBeNull();
    expect(stored().exam).toEqual(exam);

    // A later tap counts, and a second one takes it back.
    await press(flag());
    expect(stored().exam!.flagged).toEqual([examIds[0]]);
    await press(flag());
    expect(stored().exam!.flagged).toEqual([]);
  });
});

test.each([
  [568, 1, true],
  [568, 1.6, false], // too little room for the question between the time and the buttons
  [812, 1.6, true],
])("at a height of %d and text size %d, the buttons stay in view: %s", async (height, fontScale, stays) => {
  const window = Dimensions.get("window");
  await act(() => Dimensions.set({ window: { ...window, width: 320, height, fontScale } }));
  await open({ exam: running(1, 0) }, "/exam");
  const scrolling = within(screen.getByTestId("screen"));
  for (const name of ["Next", "All questions"]) {
    expect(scrolling.queryAllByRole("button", { name })).toHaveLength(stays ? 0 : 1);
  }
  await act(() => Dimensions.set({ window }));
});

test("the start of an exam does not lead to former results", async () => {
  await open({ attempts: [{ ...running(20, 2), score: 20, durationSec: 60 }] }, "/exam");
  button("Start exam");
  expect(screen.queryByRole("button", { name: /results/ })).toBeNull();
});

test("the focus moves to the new question", async () => {
  await open({ exam: running(1, 0) }, "/exam");
  await press(button("Next"));
  expect(textsOf(focus.mock.calls)).toEqual(["Question 2 of 33"]);
});

test.each(["ios", "android"] as const)(
  "on %s, the focus follows after a jump in the list",
  async (system) => {
    const os = jest.replaceProperty(Platform, "OS", system);
    await open({ exam: running(1, 0) }, "/exam");
    await press(button("All questions"));
    await userEvent.setup().press(button("Question 7"));
    screen.getByText("Question 7 of 33");
    // An iPhone would take it back while the list is closing.
    expect(focus).toHaveBeenCalledTimes(system === "ios" ? 0 : 1);
    await wait(CLOSING_MS);
    expect(textsOf(focus.mock.calls)).toEqual(["Question 7 of 33"]);

    // The list opens again, and closing it moves nothing.
    await wait();
    await press(button("All questions"));
    await press(button("Close"));
    expect(focus).toHaveBeenCalledTimes(1);
    os.restore();
  },
);

test("cancelling after the end of the time keeps the result", async () => {
  const exam = running(17, 0);
  await open({ exam }, "/exam");
  await press(button("Cancel exam"));
  // The phone was busy, so nothing has noticed the end yet.
  jest.setSystemTime(exam.startedAt + 60 * MINUTE);
  await press(dialog().getByRole("button", { name: "Cancel and delete" }));
  expect(stored().exam).toBeNull();
  expect(stored().attempts).toMatchObject([{ score: 17, durationSec: 3600 }]);
  expect(app.getPathname()).toBe("/test/results");
});

test("after an exam that was opened from another tab, back leads to the page of the test", async () => {
  await open({ exam: running(17, 0) }, "/");
  await act(() => router.navigate("/exam"));
  await press(button("Finish exam"));
  await press(confirm());
  expect(app.getPathname()).toBe("/test/results");
  await act(() => router.back());
  expect(app.getPathname()).toBe("/test");
});

test("cancelling deletes the exam, without a result", async () => {
  await open({ exam: running(3, 0) }, "/exam");
  await press(button("Cancel exam"));
  await press(dialog().getByRole("button", { name: "Cancel and delete" }));
  expect(stored()).toMatchObject({ exam: null, attempts: [], results: {} });
  button("Start exam");
});

describe("the time", () => {
  test("runs out while the exam is open", async () => {
    const exam = running(17, 0, 60);
    await open({ exam: { ...exam, startedAt: exam.startedAt + 3000 } }, "/exam");
    screen.getByText("00:03");
    await press(button("Finish exam")); // the question closes too
    await fireEvent(screen.getByTestId("dialog"), "show");
    for (let second = 0; second < 3; second++) await wait(1000);
    expect(app.getPathname()).toBe("/test/results");
    expect(screen.queryByTestId("dialog")).toBeNull();
    screen.getByText("The time ran out, so the exam was submitted automatically.");
    expect(stored().attempts).toMatchObject([{ score: 17, durationSec: 3600 }]);
    expect(spoken()[0]).toMatch(/^The time ran out.* Passed\. 17 of 33 correct$/);
  });

  /** The phone stops the clocks of an app in the background. */
  async function inBackground(minutes: number) {
    jest.setSystemTime(Date.now() + minutes * MINUTE);
    await act(() => {
      for (const [, listener] of appState.mock.calls) listener("active");
    });
  }

  test("goes on in the background, and is right at once", async () => {
    await open({ exam: running(0, 0, 10) }, "/exam");
    screen.getByText("50:00");
    await inBackground(20);
    screen.getByText("30:00");
    await inBackground(31);
    await wait();
    expect(app.getPathname()).toBe("/test/results");
    expect(stored().attempts).toHaveLength(1);
  });

  test("runs out in the background, while another tab is open", async () => {
    await open({ exam: running(16, 0) }, "/b1");
    await inBackground(61);
    expect(app.getPathname()).toBe("/b1");
    expect(stored().exam).toBeNull();
    expect(stored().attempts).toMatchObject([{ score: 16, durationSec: 3600 }]);
    await press(button("Citizenship test"));
    await press(button("Detailed results"));
    screen.getByRole("heading", { name: "Not passed this time" });
  });

  test("runs out while the app is closed", async () => {
    await open({ exam: running(20, 2, 90) }, "/");
    expect(stored().exam).toBeNull();
    expect(stored().attempts).toMatchObject([{ score: 20, durationSec: 3600 }]);
  });

  test("the last minutes are spoken, each once", async () => {
    await open({ exam: { ...running(0, 0, 55), startedAt: Date.now() - 55 * MINUTE + 1000 } }, "/exam");
    await wait(5000);
    expect(spoken()).toEqual(["Minutes left: 5"]);
  });
});

test("a running exam goes on after leaving, and after a restart of the app", async () => {
  await open({}, "/test");
  await press(button(/^Exam simulation/));
  await press(button("Start exam"));
  await press(button("Next"));
  await press(screen.getAllByRole("radio")[3]);
  const { exam } = stored();
  await act(() => router.back());
  await wait();
  expect(app.getPathname()).toBe("/test");
  screen.getByText("You have an exam in progress.");

  await screen.unmount();
  jest.setSystemTime(Date.now() + 20 * MINUTE);
  await open(stored());
  screen.getByText("You have an exam in progress.");
  await press(button(/^Exam simulation/));
  screen.getByText("Question 2 of 33");
  expect(screen.getAllByRole("radio")[3]).toBeChecked();
  expect(stored().exam).toEqual(exam);
  screen.getByText(/^39:5/);
});

test("an exam with a question that no longer exists can only be deleted", async () => {
  const exam = running(0, 0);
  await open({ exam: { ...exam, questionIds: ["gen-999", ...examIds.slice(1)] } }, "/exam");
  screen.getByText(/^This exam cannot continue/);
  await press(button("Delete this exam"));
  expect(stored()).toMatchObject({ exam: null, attempts: [] });
  button("Start exam");
});

describe("results", () => {
  const attempt = (score: number, startedAt: number): ExamAttempt => {
    const { state, questionIds, answers } = running(score, 2);
    return { startedAt, state, questionIds, answers, score, durationSec: 754 };
  };

  test("without an exam: the progress, and the way to the exam", async () => {
    await open({ results: { "gen-001": { correct: 1, wrong: 1, streak: 1 } } }, "/test/results");
    screen.getByText("Questions answered: 1 of 300");
    screen.getByText("Correct: 50%");
    screen.getByText(/^You have not finished an exam yet/);
    await press(button("Go to the exam simulation"));
    expect(app.getPathname()).toBe("/exam");
  });

  test("the newest exam, its mistakes, the average, and all exams", async () => {
    const day = 24 * 60 * MINUTE;
    await open(
      {
        attempts: [attempt(10, Date.now() - 2 * day), attempt(20, Date.now() - day)],
        results: { "gen-021": { correct: 0, wrong: 1, streak: 0 } },
      },
      "/test/results",
    );
    screen.getByRole("heading", { name: "Passed" });
    expect(value("Time used (minutes)")).toHaveTextContent("Time used (minutes)12:34");
    screen.getByText("Average of your last 2 exam simulations: 15 of 33 correct.");
    screen.getByRole("heading", { name: "Wrong answers (2)" });
    screen.getByRole("heading", { name: "Not answered (11)" });
    screen.getByText(/^Not passed: 10 of 33 correct$/);
    screen.getByText(/^Passed: 20 of 33 correct$/);
    // An old occasion does not come back.
    expect(screen.queryByTestId("confetti", { includeHiddenElements: true })).toBeNull();

    const question = byId(examIds[20]);
    expect(screen.queryByText(question.explanation!.en!)).toBeNull();
    await press(button("Question 21"));
    expect(button("Question 21")).toBeExpanded();
    screen.getByText("Your answer is wrong");
    screen.getByText(question.explanation!.en!);

    // A tap on the text opens it too. The text disappears, so the focus moves to the name.
    focus.mockClear();
    await press(screen.getByText(byId(examIds[21]).text.de));
    expect(button("Question 22")).toBeExpanded();
    expect(textsOf(focus.mock.calls)).toEqual(["Question 22"]);

    expect(mainButtons()).toEqual([button("New exam")]);
    await press(button("Mistakes and bookmarks"));
    expect(app.getPathname()).toBe("/test/review");
    await act(() => router.back());
    expect(app.getPathname()).toBe("/test/results");
  });

  const oldMistake = { "gen-300": { correct: 0, wrong: 1, streak: 0 } };
  test.each([
    ["passed", 17, 2, {}, "New exam", "/exam"],
    ["failed with wrong answers", 10, 2, {}, "Repeat your wrong answers", "/test/review"],
    ["failed without a wrong answer", 10, 0, {}, "Go to practice", "/practice"],
    ["the same, with an old mistake", 10, 0, oldMistake, "Go to practice", "/practice"],
  ])("one main button: %s", async (_, right, wrongs, results, name, path) => {
    await open({ exam: running(right, wrongs), results }, "/exam");
    await press(button("Finish exam"));
    await press(confirm());
    expect(mainButtons()).toEqual([button(name)]);
    const repeat = screen.queryByRole("button", { name: "Repeat your wrong answers" });
    expect(!!repeat).toBe(path === "/test/review");
    await press(button(name));
    expect(app.getPathname()).toBe(path);
  });

  test("practice starts at once, also after an older one is over", async () => {
    startPracticeSession(["gen-001"], "be");
    endPracticeSession();
    await open({ attempts: [attempt(10, 1000)] }, "/test/results");
    await press(button("Go to practice"));
    screen.getByText(/^Question 1 of /);
    expect(screen.queryByRole("heading", { name: "Practice finished" })).toBeNull();
    await act(() => closePracticeSession());
  });

  test("failed, but the mistakes have left the list since then", async () => {
    await open({ attempts: [attempt(10, 1000)] }, "/test/results");
    expect(mainButtons()).toEqual([button("Go to practice")]);
    expect(screen.queryByText("Mistakes and bookmarks")).toBeNull(); // nothing is there
  });

  test("a new exam from the results leads to its own results", async () => {
    await open({ attempts: [attempt(10, 1000)] }, "/test/results");
    const old = screen.getByTestId("screen");
    await press(button("New exam"));
    await press(button("Start exam"));
    await press(button("Finish exam"));
    await press(confirm());
    expect(app.getPathname()).toBe("/test/results");
    screen.getByText("0 of 33 correct");
    expect(screen.getByTestId("screen")).not.toBe(old); // so it begins at the top
    await act(() => router.back());
    expect(app.getPathname()).toBe("/test");
  });

  test("confetti waits until the results are in front", async () => {
    await open({ attempts: [attempt(20, 5000)] }, "/b1");
    celebrate("exam 5000");
    await press(button("Citizenship test"));
    await press(button("Detailed results"));
    screen.getByTestId("confetti", { includeHiddenElements: true });
  });
});

describe("review", () => {
  const wrong = { correct: 0, wrong: 1, streak: 0 };

  test("the wrong answers of the general questions and the own state", async () => {
    await open(
      {
        results: {
          "gen-002": wrong,
          "gen-003": { correct: 2, wrong: 1, streak: 2 }, // right twice, so it left the list
          "be-001": wrong,
          "by-001": wrong,
        },
        bookmarks: ["gen-005"],
      },
      "/test/review",
    );
    expect(radio("Answered wrong (2)")).toBeChecked();
    button("General question 2");
    button("State question 1");
    expect(screen.queryByRole("button", { name: "General question 3" })).toBeNull();
    screen.getByText(/2 times in a row/);

    await press(button("Repeat your wrong answers"));
    expect(app.getPathname()).toBe("/practice");
    screen.getByText("Question 1 of 2");
  });

  test("bookmarks can be removed, until the list is empty", async () => {
    await open({ bookmarks: ["gen-005", "gen-007"] }, "/test/review");
    expect(radio("Bookmarked (2)")).toBeChecked();
    await press(button("General question 5"));
    focus.mockClear();
    await press(button("Remove bookmark"));
    expect(stored().bookmarks).toEqual(["gen-007"]);
    expect(textsOf(focus.mock.calls)).toEqual(["General question 7"]);
    expect(screen.queryByRole("button", { name: "General question 5" })).toBeNull();
    await press(button("General question 7"));
    await press(button("Remove bookmark"));
    screen.getByText(/^You have no bookmarks\./);
    await press(radio("Answered wrong (0)"));
    screen.getByText(/^You have no wrong answers to repeat/);
    await press(button("Go to practice"));
    expect(app.getPathname()).toBe("/practice");
  });

  test("a long list is complete", async () => {
    await open({ bookmarks: catalog.slice(0, 200).map(({ id }) => id) }, "/test/review");
    for (let part = 0; part < 10; part++) await wait(0);
    expect(screen.getAllByRole("button", { name: /^General question/ })).toHaveLength(200);
  });
});
