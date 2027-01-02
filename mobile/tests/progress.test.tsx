import { act } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen, within } from "expo-router/testing-library";
import { Dimensions } from "react-native";
import { deckStats } from "../../src/b1/stats";
import { TIPS } from "../../src/b1/tips";
import { PASS_SCORE } from "../../src/citizenship/exam";
import { CHART_EXAMS } from "../../src/citizenship/stats";
import { CARD_IDS, questionTotal } from "../../src/content-facts";
import { setLanguage } from "../../src/i18n";
import { addDays, localDay } from "../../src/lib/day";
import { updateProgress, type ExamAttempt, type Progress } from "../../src/progress";
import { emptyProgress } from "../../src/progress/progress";
import { createFakeStorage } from "./fake-storage";
import { button, press, wait } from "./taps";

const mockStorage = createFakeStorage();
// A getter, because the imports above need it before it is there.
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  get default() {
    return mockStorage;
  },
}));

const KEY = "deutschpass.progress";

let app: ReturnType<typeof renderRouter>;

beforeAll(() => jest.useFakeTimers({ doNotFake: ["setImmediate"] }));
afterAll(() => jest.useRealTimers());

beforeEach(() => setLanguage("en"));

/** Opens "My progress" with this progress on the phone. */
async function open(progress: object = {}) {
  mockStorage.saved.delete(KEY);
  updateProgress((current) => current); // forgets what the test before had in memory
  mockStorage.saved.set(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
  updateProgress((current) => current);
  app = renderRouter("./app", { initialUrl: "/progress" });
  await app;
  // For "firstTap": renderRouter starts this clock again at 0 each time, a phone does not.
  jest.spyOn(performance, "now").mockImplementation(() => Date.now());
  await wait(); // after the last tap of the test before
}

const today = () => localDay(Date.now());
const right = { correct: 1, wrong: 0, streak: 1 };
const wrong = { correct: 0, wrong: 1, streak: 0 };
/** The oldest first. */
const exams = (...scores: number[]): ExamAttempt[] =>
  scores.map((score, index) => ({
    startedAt: Date.now() - (scores.length - index) * 86_400_000,
    state: "be",
    questionIds: Array.from({ length: 33 }, (_, number) => `gen-${number + 1}`),
    answers: Array(33).fill(0),
    score,
    durationSec: 600,
  }));
const chart = () => screen.getByTestId("exam-chart");

test("without progress: both ways to start, no empty boxes, nothing to save", async () => {
  await open({ state: "be" });
  screen.getByText("Your results will appear here. Where would you like to start?");
  button("Restore from a backup");
  expect(screen.queryByRole("button", { name: "Back up your progress" })).toBeNull();
  await press(button("Prepare for German B1"));
  expect(app.getPathname()).toBe("/b1");
});

test("the numbers are those of the shared code", async () => {
  const cards = Object.fromEntries(
    CARD_IDS.slice(0, 30).map(({ id }, index) => [
      id,
      { box: index < 12 ? 5 : 2, due: addDays(today(), 3) },
    ]),
  ) as Progress["cards"];
  await open({
    state: "be",
    results: { "gen-001": right, "gen-002": wrong, "be-001": wrong, "hh-001": wrong },
    cards,
    tips: { [TIPS[0].slug]: today(), [TIPS[1].slug]: addDays(today(), -1) },
  });
  const { known, learning } = deckStats(CARD_IDS, cards, today());
  expect([known, learning]).toEqual([12, 18]);

  screen.getByText(`Answered: 3 of ${questionTotal("be")} questions`);
  button("Review 2 wrong questions");
  screen.getByText(`30 / ${CARD_IDS.length}`);
  screen.getByText("You know: 12");
  screen.getByText("Learning: 18");
  screen.getByText(`2 / ${TIPS.length}`);
  screen.getByText("2 days in the last 4 weeks");
  screen.getByLabelText(/^2 days in the last 4 weeks\. You practiced on: /);
  expect(screen.queryByTestId("exam-chart")).toBeNull();
  const part = (stage: string) =>
    screen.getByTestId(`stage-${stage}`, { includeHiddenElements: true }).props.style.width;
  expect(part("known")).toBe(`${(12 / CARD_IDS.length) * 100}%`);
  expect(part("learning")).toBe(`${(18 / CARD_IDS.length) * 100}%`);
});

test("only one section is started: the other one has its way to start", async () => {
  await open({ results: { "gen-001": right } });
  button("Prepare for German B1");
  expect(screen.queryByText(/in the last 4 weeks/)).toBeNull();
  await press(button("Go to the exam simulation"));
  expect(app.getPathname()).toBe("/exam");
});

describe("the exams", () => {
  test("the last ones as bars, with a text that says the same", async () => {
    const scores = [33, 3, 16, 17, 20, 21, 22, 23, 24, 25];
    await open({ attempts: exams(...scores) });
    const spoken = (chart().props["aria-label"] ?? chart().props.accessibilityLabel).split("\n");
    expect(spoken).toHaveLength(CHART_EXAMS);
    expect(spoken[0]).toMatch(/16 of 33.*, not passed$/i);
    expect(spoken[1]).toMatch(/17 of 33.*, passed$/i);
    for (const score of scores.slice(-CHART_EXAMS)) within(chart()).getByText(String(score));
    within(chart()).getByText(`Pass\n${PASS_SCORE}`);
    screen.getByText(/^Average of your last 3 exam simulations: 24 of 33/);
    await press(button("All results"));
    expect(app.getPathname()).toBe("/test/results");
    await act(() => router.back());
    expect(app.getPathname()).toBe("/test");
  });

  test.each(["en", "tr"] as const)("all of them fit on a narrow screen (%s)", async (language) => {
    const window = Dimensions.get("window");
    setLanguage(language);
    await open({ attempts: exams(...Array.from({ length: 9 }, (_, index) => 20 + index)) });
    await act(() => Dimensions.set({ window: { ...window, width: 320, fontScale: 1 } }));
    for (let score = 21; score <= 28; score++) within(chart()).getByText(String(score));
    // With the largest text only those that have room, the newest ones.
    await act(() => Dimensions.set({ window: { ...window, width: 320, fontScale: 3.571 } }));
    expect(within(chart()).queryByText("21")).toBeNull();
    within(chart()).getByText("28");
    await act(() => Dimensions.set({ window }));
  });

  test("a single one has no average", async () => {
    await open({ attempts: exams(3) });
    within(chart()).getByText("3");
    expect(screen.queryByText(/Average/)).toBeNull();
  });
});
