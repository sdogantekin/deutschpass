import { act, userEvent } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen, within } from "expo-router/testing-library";
import { AccessibilityInfo } from "react-native";
import questions from "../../content/citizenship/questions.json";
import { closePracticeSession } from "../../src/citizenship/practice-session";
import type { Question } from "../../src/citizenship/question";
import { questionTotal } from "../../src/content-facts";
import { setLanguage } from "../../src/i18n";
import { updateProgress, type Progress } from "../../src/progress";
import { emptyProgress } from "../../src/progress/progress";
import { QUESTION_IMAGES } from "../src/question-images";
import { createFakeStorage } from "./fake-storage";

const mockStorage = createFakeStorage();
// A getter, because the imports above need it before it is there.
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  get default() {
    return mockStorage;
  },
}));

const KEY = "deutschpass.progress";
const catalog = questions as Question[];
const byId = (id: string) => catalog.find((question) => question.id === id)!;
const focus = jest.spyOn(AccessibilityInfo, "sendAccessibilityEvent");
const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions");

const user = userEvent.setup();
let app: ReturnType<typeof renderRouter>;

beforeAll(() => jest.useFakeTimers({ doNotFake: ["setImmediate"] }));
afterAll(() => jest.useRealTimers());

beforeEach(() => {
  closePracticeSession();
  setLanguage("en");
  focus.mockReset();
  announce.mockReset();
});

/** Opens a screen with this progress on the phone. */
async function open(progress: Partial<Progress> = {}, initialUrl = "/test") {
  mockStorage.saved.set(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
  updateProgress((current) => current); // reads the storage again
  app = renderRouter("./app", { initialUrl });
  await app;
  // For "firstTap": renderRouter starts this clock again at 0 each time, a phone does not.
  jest.spyOn(performance, "now").mockImplementation(() => Date.now());
  await wait(); // after the last tap of the test before
}

const stored = () => JSON.parse(mockStorage.saved.get(KEY)!) as Progress;
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const radio = (name: string | RegExp) => screen.getByRole("radio", { name });
const wait = () => act(() => jest.advanceTimersByTime(500));
/** A tap, and then time to look. */
async function press(element: ReturnType<typeof button>) {
  await user.press(element);
  await wait();
}
/** Both taps of a double tap, each on what is there at that time. */
async function doubleTap(...elements: (() => ReturnType<typeof button>)[]) {
  for (const element of elements) await user.press(element());
  await wait();
}
/** The question on the screen of the practice, by its German text and its answers. */
function shownQuestion(): Question {
  const shown = catalog.find(
    ({ text, answers }) =>
      screen.queryByRole("heading", { name: text.de }) &&
      answers.every(({ de }) => screen.queryAllByText(de, { includeHiddenElements: true }).length),
  );
  if (!shown) throw new Error("No question on the screen");
  return shown;
}
const answerButton = (question: Question, index: number) => button(question.answers[index].de);
const right = (question: Question) => answerButton(question, question.correctIndex);
const wrong = (question: Question) => answerButton(question, (question.correctIndex + 1) % 4);
const result = (correct: number, wrong: number, streak: number) => ({ correct, wrong, streak });

describe("the page of the test", () => {
  test("a new user", async () => {
    await open();
    expect(screen.getByText("Einbürgerungstest").props.accessibilityLanguage).toBe("de");
    screen.getByText(`Answered: 0 of ${questionTotal(null)} questions`);
    button("Start practicing");
    button("Choose your state");
    button("Exam simulation 33 questions, 60 minutes, 17 correct to pass");
    for (const text of ["Choose the questions", "Detailed results", "1 wrong"]) {
      expect(screen.queryByText(text)).toBeNull();
    }
  });

  test("a returning user with a state and a running exam", async () => {
    await open({
      state: "be",
      results: { "gen-001": result(0, 1, 0), "be-001": result(1, 0, 1) },
      exam: {
        startedAt: Date.now() - 60_000,
        state: "be",
        questionIds: catalog.slice(0, 33).map(({ id }) => id),
        answers: Array(33).fill(null),
        flagged: [],
        position: 0,
      },
    });
    screen.getByText(`Answered: 2 of ${questionTotal("be")} questions`);
    button("Continue practicing");
    button("Choose the questions");
    button("Detailed results");
    screen.getByText("Berlin");
    button("Change, Your state");
    screen.getByText("1 wrong");
    screen.getByText("You have an exam in progress.");
  });

  test("choosing a state saves it, and the numbers follow", async () => {
    await open();
    await press(button("Choose your state"));
    const list = within(screen.getByTestId("sheet"));
    expect(list.getAllByRole("radio")).toHaveLength(16);
    await press(list.getByRole("radio", { name: "Bavaria" }));
    expect(screen.queryByTestId("sheet")).toBeNull();
    expect(stored().state).toBe("by");
    screen.getByText("Bavaria");
    screen.getByText(`Answered: 0 of ${questionTotal("by")} questions`);

    await press(button("Change, Your state"));
    expect(radio("Bavaria")).toBeChecked();
    await press(button("Close"));
    expect(stored().state).toBe("by");
  });

  test.each([
    [/^Exam simulation/, "/exam"],
    ["Read questions with answers", "/study"],
    ["Mistakes and bookmarks", "/test/review"],
    ["Detailed results", "/test/results"],
  ])("a double tap on %s opens its screen once", async (name, path) => {
    await open({ results: { "gen-001": result(1, 0, 1) } });
    await doubleTap(
      () => screen.getByRole("button", { name, includeHiddenElements: true }),
      () => screen.getByRole("button", { name, includeHiddenElements: true }),
    );
    expect(app.getPathname()).toBe(path);
    await act(() => router.back());
    expect(app.getPathname()).toBe("/test");
  });
});

describe("practice", () => {
  test("starts with the tap, and the answer is saved at once", async () => {
    await open();
    await press(button("Start practicing"));
    expect(app.getPathname()).toBe("/practice");
    screen.getByText(`Question 1 of ${questionTotal(null)}`);
    expect(button("Previous")).toBeDisabled();
    const question = shownQuestion();
    const answer = right(question);
    expect(answer.props.accessibilityLanguage).toBe("de");
    expect(screen.queryByText("Explanation")).toBeNull();

    focus.mockClear();
    await press(answer);
    expect(stored().results).toEqual({ [question.id]: result(1, 0, 1) });
    screen.getByText("Your answer is correct");
    screen.getByText("Your answer is correct.");
    screen.getByText("Explanation");
    screen.getByText(question.explanation!.en!);
    // Read out once: by the focus, without an announcement.
    expect(focus).toHaveBeenCalledTimes(1);
    expect(focus.mock.calls[0][1]).toBe("focus");
    expect(announce).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: question.answers[0].de })).toBeNull();
  });

  test("a wrong answer shows both, in words", async () => {
    await open();
    await press(button("Start practicing"));
    const question = shownQuestion();
    await press(wrong(question));
    expect(stored().results).toEqual({ [question.id]: result(0, 1, 0) });
    screen.getByText("Your answer is wrong");
    screen.getByText("Your answer is wrong.");
    screen.getByText("Correct answer");
    screen.getByText("Correct answer:");
  });

  test("a double tap neither answers the next question nor skips one", async () => {
    await open();
    // The second tap of the start lands on an answer.
    await doubleTap(
      () => button("Start practicing"),
      () => answerButton(shownQuestion(), 0),
    );
    expect(stored().results).toEqual({});

    await press(answerButton(shownQuestion(), 0));
    await doubleTap(
      () => button("Next"),
      () => answerButton(shownQuestion(), 0),
    );
    expect(Object.keys(stored().results)).toHaveLength(1);
    screen.getByText(`Question 2 of ${questionTotal(null)}`);

    await doubleTap(
      () => button("Next"),
      () => button("Next"),
    );
    screen.getByText(`Question 3 of ${questionTotal(null)}`);
    await doubleTap(
      () => answerButton(shownQuestion(), 1),
      () => button("Next"),
    );
    screen.getByText(`Question 3 of ${questionTotal(null)}`);
  });

  test("goes on after leaving, also with the answer that was given", async () => {
    await open();
    await press(button("Start practicing"));
    await press(button("Next"));
    const question = shownQuestion();
    await press(right(question));
    await act(() => router.back());
    expect(app.getPathname()).toBe("/test");
    await wait();

    await press(button("Continue practicing"));
    screen.getByText(`Question 2 of ${questionTotal(null)}`);
    expect(shownQuestion()).toBe(question);
    screen.getByText("Your answer is correct.");
  });

  test.each([
    ["Not answered yet", questionTotal(null) - 3, null],
    ["Answered wrong", 1, "gen-002"],
    ["Bookmarked", 1, "gen-005"],
  ])("only the questions of the filter %s", async (filter, count, id) => {
    await open({
      results: {
        "gen-001": result(1, 0, 1),
        "gen-002": result(0, 1, 0),
        "gen-003": result(2, 1, 2), // right twice in a row, so no longer wrong
      },
      bookmarks: ["gen-005"],
    });
    await press(button("Choose the questions"));
    screen.getByText(`Questions: ${questionTotal(null)}`);
    await press(radio(filter));
    expect(radio(filter)).toBeChecked();
    expect(radio("All")).not.toBeChecked();
    screen.getByText(`Questions: ${count}`);
    expect(announce.mock.calls).toEqual([[`Questions: ${count}`, { queue: true }]]);

    await press(button("Start"));
    screen.getByText(`Question 1 of ${count}`);
    if (id) expect(shownQuestion()).toBe(byId(id));
    else expect(["gen-001", "gen-002", "gen-003"]).not.toContain(shownQuestion().id);
  });

  test("without a match there is no start, and the reason is there", async () => {
    await open({}, "/practice");
    await press(radio("Bookmarked"));
    screen.getByText(/^You have no bookmarks here/);
    expect(screen.queryByRole("button", { name: "Start" })).toBeNull();

    await press(radio("All"));
    await press(radio("Only questions about your state"));
    screen.getByText("Choose your state to practice its questions.");
    await press(button("Choose your state"));
    await press(radio("Berlin"));
    screen.getByText("Questions: 10");
  });

  test("bookmark, end, summary, new practice with the same options, and review", async () => {
    await open({ bookmarks: ["gen-001", "gen-002", "gen-003"] }, "/practice");
    await press(radio("Bookmarked"));
    await press(radio("As in the catalog"));
    await press(button("Start"));
    await press(right(byId("gen-001")));
    await press(screen.getByRole("checkbox"));
    expect(stored().bookmarks).toEqual(["gen-002", "gen-003"]);
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    await press(button("Next"));
    await press(wrong(byId("gen-002")));
    await press(button("End practice"));

    screen.getByRole("heading", { name: "Practice finished" });
    for (const row of ["Correct answers", "Wrong answers", "Not answered"]) {
      expect(screen.getByText(row).parent).toHaveTextContent(`${row}1`);
    }
    await press(button("New practice"));
    expect(radio("Bookmarked")).toBeChecked();
    screen.getByText("Questions: 2");

    await press(button("Start"));
    await press(button("Next"));
    await press(button("Finish"));
    await press(button("Mistakes and bookmarks"));
    expect(app.getPathname()).toBe("/test/review");
    await act(() => router.back());
    expect(app.getPathname()).toBe("/test");
  });

  test("another state ends the session", async () => {
    await open({ state: "be" });
    await press(button("Start practicing"));
    await press(button("Next"));
    await act(() => router.back());
    await press(button("Change, Your state"));
    await press(radio("Hamburg"));
    await press(button("Start practicing"));
    screen.getByText(`Question 1 of ${questionTotal("hh")}`);
  });
});

describe("the translation", () => {
  const question = byId("gen-001");

  test("can be hidden and shown, for all questions", async () => {
    await open({}, "/study");
    const translation = screen.getByText(question.text.en!);
    expect(translation.props.accessibilityLanguage).toBe("en");
    expect(screen.getByText(question.text.de).props.accessibilityLanguage).toBe("de");
    await press(button("Hide translation"));
    expect(screen.queryByText(question.text.en!)).toBeNull();
    screen.getByText(question.explanation!.en!); // stays
    expect(stored().contentLanguage).toBe("de");

    await press(button("Next"));
    expect(screen.queryByText(byId("gen-002").text.en!)).toBeNull();
    await press(button("Show translation"));
    screen.getByText(byId("gen-002").text.en!);
  });

  test("follows the language of the app", async () => {
    setLanguage("tr");
    await open({ state: "by" }, "/study");
    screen.getByText(question.text.tr!);
    await press(radio("Eyaletinin soruları"));
    expect(screen.getByText("Bayern").props.accessibilityLanguage).toBe("de");
  });
});

describe("reading the questions", () => {
  test("shows the answer, and comes back to the same question", async () => {
    await open({}, "/study");
    screen.getByText("Question 1 of 300");
    screen.getByText("Correct answer");
    expect(button("Previous")).toBeDisabled();
    // Nothing can be answered here, so fast taps all count.
    await doubleTap(
      () => button("Next"),
      () => button("Next"),
    );
    screen.getByText("Question 3 of 300");
    expect(stored().study.positions.general).toBe(2);
    expect(stored().results).toEqual({});

    await open(stored(), "/study");
    screen.getByText("Question 3 of 300");
  });

  test("goes to a number, also far away", async () => {
    await open({ study: { scope: "general", positions: { general: 199, state: 0 } } }, "/study");
    await press(button("Go to question"));
    expect(radio("200")).toBeChecked();
    await press(radio("205"));
    expect(screen.queryByTestId("sheet")).toBeNull();
    screen.getByText("Question 205 of 300");
  });

  test("the questions of a state need a state", async () => {
    await open({}, "/study");
    await press(radio("Questions about your state"));
    screen.getByText("Choose your state to see its questions.");
    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
    await press(button("Choose your state"));
    await press(radio("Berlin"));
    screen.getByText("Question 1 of 10");
  });
});

describe("pictures", () => {
  test("every picture of the catalog has a file, and every file is used", () => {
    const used = catalog.flatMap(({ image }) => image ?? []);
    expect(used).toHaveLength(43);
    expect(Object.keys(QUESTION_IMAGES).sort()).toEqual(used.sort());
  });

  test("a picture has a description and opens in large", async () => {
    await open({ study: { scope: "general", positions: { general: 20, state: 0 } } }, "/study");
    const { imageAlt, image } = byId("gen-021");
    const picture = screen.getByLabelText(imageAlt!.en);
    expect(picture.props.source).toMatchObject({ uri: image });
    await press(button("Enlarge image"));
    const large = within(screen.getByTestId("large-image"));
    expect(large.getByLabelText(imageAlt!.en)).toHaveStyle({ width: 800, height: 600 });
    await press(large.getByRole("button", { name: "Close" }));
    expect(screen.queryByTestId("large-image")).toBeNull();
  });
});
