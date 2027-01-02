import { AppState } from "react-native";
import { addDays } from "../../src/lib/day";
import type { ExamAttempt, Progress } from "../../src/progress";
import { emptyProgress } from "../../src/progress/progress";
import { askForRating, endGoodMoment, markExamShown, startGoodMoment } from "../src/rating";
import { createFakeStorage } from "./fake-storage";
import { reviews } from "./fake-store-review";

const mockStorage = createFakeStorage();
// A getter, because the imports above need it before it is there.
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  get default() {
    return mockStorage;
  },
}));

const KEY = "deutschpass.rating";
const NOW = new Date("2027-05-10T12:00").getTime();
const TODAY = "2027-05-10";

beforeEach(() => {
  jest.useFakeTimers({ now: NOW });
  AppState.currentState = "active";
  mockStorage.saved.clear();
  mockStorage.isBroken = false;
  mockStorage.fullFor = null;
  Object.assign(reviews, { asked: 0, isAvailable: true, isBroken: false });
  endGoodMoment();
});
afterAll(() => jest.useRealTimers());

const attempt = (score: number, endedAt = NOW - 60_000): ExamAttempt => ({
  startedAt: endedAt - 600_000,
  state: "be",
  questionIds: Array(33).fill("gen-001"),
  answers: Array(33).fill(0),
  score,
  durationSec: 600,
});
/** With cards on so many days up to today. */
const days = (count: number, change: Partial<Progress> = {}): Progress => ({
  ...emptyProgress(),
  cardsByDay: Object.fromEntries(
    Array.from({ length: count }, (_, index) => [addDays(TODAY, -index), 5]),
  ),
  ...change,
});
async function asks(progress = days(3)) {
  const before = reviews.asked;
  startGoodMoment();
  await askForRating(progress);
  return reviews.asked > before;
}

test("after a good moment, and only once for it", async () => {
  startGoodMoment();
  await askForRating(days(3));
  expect(reviews.asked).toBe(1);
  expect(mockStorage.saved.get(KEY)).toBe(TODAY);
  mockStorage.saved.clear();
  await askForRating(days(3));
  expect(reviews.asked).toBe(1);
});

describe("3 different days of practice", () => {
  test.each<[string, Progress, boolean]>([
    ["2 days with cards", days(2), false],
    ["3 days with cards", days(3), true],
    [
      "cards, a lesson and an exam",
      days(1, { tips: { a: "2027-05-08" }, attempts: [attempt(20, NOW - 3 * 86_400_000)] }),
      true,
    ],
    ["the same day three times", days(1, { tips: { a: TODAY }, attempts: [attempt(20)] }), false],
    ["a day in the future", days(2, { tips: { a: "2027-06-01" } }), false],
  ])("%s", async (_name, progress, isAsked) => {
    expect(await asks(progress)).toBe(isAsked);
  });
});

describe("once in 120 days", () => {
  test.each<[string, string, boolean]>([
    ["today", TODAY, false],
    ["119 days ago", addDays(TODAY, -119), false],
    ["120 days ago", addDays(TODAY, -120), true],
  ])("%s", async (_name, last, isAsked) => {
    mockStorage.saved.set(KEY, last);
    expect(await asks()).toBe(isAsked);
    expect(mockStorage.saved.get(KEY)).toBe(isAsked ? TODAY : last);
  });

  test.each(["2030-01-01", "", "null", "2027-13-45"])(
    "with the date %j, the pause starts again",
    async (last) => {
      mockStorage.saved.set(KEY, last);
      expect(await asks()).toBe(false);
      expect(mockStorage.saved.get(KEY)).toBe(TODAY);
      jest.setSystemTime(NOW + 121 * 86_400_000);
      expect(await asks()).toBe(true);
    },
  );

  test("not if the date cannot be read or saved", async () => {
    mockStorage.fullFor = KEY;
    expect(await asks()).toBe(false);
    mockStorage.isBroken = true;
    expect(await asks()).toBe(false);
  });
});

test("not if the store has no window, and then the date stays free", async () => {
  reviews.isAvailable = false;
  expect(await asks()).toBe(false);
  expect(mockStorage.saved.has(KEY)).toBe(false);
});

test("a fault of the store is silent and counts as asked", async () => {
  reviews.isBroken = true;
  await asks();
  expect(mockStorage.saved.get(KEY)).toBe(TODAY);
});

test("not while the app is behind, during an exam, or on the next day", async () => {
  AppState.currentState = "background";
  expect(await asks()).toBe(false);
  AppState.currentState = "active";
  const exam = { ...attempt(0), flagged: [], position: 0 };
  expect(await asks(days(3, { exam }))).toBe(false);
  startGoodMoment();
  jest.setSystemTime(NOW + 86_400_000);
  await askForRating(days(3));
  expect(reviews.asked).toBe(0);
});

test("an exam that failed after the good moment ends it, one before does not", async () => {
  expect(await asks(days(3, { attempts: [attempt(16, NOW)] }))).toBe(false);
  expect(await asks(days(3, { attempts: [attempt(17, NOW)] }))).toBe(true);
  mockStorage.saved.clear();
  expect(await asks(days(3, { attempts: [attempt(16)] }))).toBe(true);
});

describe("the result of an exam", () => {
  async function asksAfter(shown: ExamAttempt) {
    const before = reviews.asked;
    markExamShown(shown);
    await askForRating(days(3, { attempts: [shown] }));
    return reviews.asked > before;
  }

  test("passed today: once, also if it is seen again", async () => {
    const passed = attempt(17);
    expect(await asksAfter(passed)).toBe(true);
    mockStorage.saved.clear();
    expect(await asksAfter(passed)).toBe(false);
  });

  test("not failed, and not an old one", async () => {
    expect(await asksAfter(attempt(16, NOW - 1000))).toBe(false);
    expect(await asksAfter(attempt(33, NOW - 86_400_000))).toBe(false);
  });
});
