import { act } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen } from "expo-router/testing-library";
import { AppState, Linking, Platform, Share } from "react-native";
import questions from "../../content/citizenship/questions.json";
import { startCardSession } from "../../src/b1/card-session";
import { DECKS } from "../../src/b1/decks";
import { setLanguage } from "../../src/i18n";
import type { Language } from "../../src/i18n/language";
import { addDays, localDay } from "../../src/lib/day";
import { updateProgress, type Progress } from "../../src/progress";
import { emptyProgress } from "../../src/progress/progress";
import { endGoodMoment } from "../src/rating";
import { phone } from "./fake-notifications";
import { createFakeStorage } from "./fake-storage";
import { reviews } from "./fake-store-review";
import { button, press, wait } from "./taps";

const mockStorage = createFakeStorage();
// A getter, because the imports above need it before it is there.
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  get default() {
    return mockStorage;
  },
}));
jest.mock("react-native/Libraries/Modal/Modal", () => jest.requireActual("./modal"));

const DAY_MS = 86_400_000;
const SITE = "https://deutschpass.serkandogantekin.com";
const deck = DECKS[0];
const exam = [
  ...questions.filter(({ scope }) => scope === "general").slice(0, 30),
  ...questions.filter(({ state }) => state === "be").slice(0, 3),
];
const today = () => localDay(Date.now());

beforeAll(() => {
  jest.useFakeTimers({ doNotFake: ["setImmediate"] });
  AppState.currentState = "active";
});
afterAll(() => jest.useRealTimers());

let share: jest.SpyInstance;
beforeEach(() => {
  jest.setSystemTime(Date.now() + 2 * DAY_MS); // the app remembers the streak of a day
  setLanguage("en");
  Object.assign(reviews, { asked: 0, isAvailable: true, isBroken: false });
  endGoodMoment();
  phone.questions = 0;
  share = jest.spyOn(Share, "share").mockResolvedValue({ action: "sharedAction" });
});
afterEach(() => jest.restoreAllMocks());

async function open(initialUrl: string, progress: Partial<Progress> = {}) {
  mockStorage.saved.clear();
  mockStorage.saved.set("deutschpass.progress", JSON.stringify({ ...emptyProgress(), ...progress }));
  updateProgress((current) => current); // reads the storage again
  const app = renderRouter("./app", { initialUrl });
  await app;
  // For "firstTap": renderRouter starts this clock again at 0 each time, a phone does not.
  jest.spyOn(performance, "now").mockImplementation(() => Date.now());
  await wait(); // after the last tap of the test before
  return app;
}
/** Steps, because each question of the phone takes some moments. */
async function look(ms: number) {
  for (let at = 0; at < ms; at += 250) await wait(250);
}
/** With cards on so many days before today. */
const daysBefore = (count: number) => ({
  cards: { [deck.cards[9].id]: { box: 2 as const, due: "2040-01-01" } },
  cardsByDay: Object.fromEntries(
    Array.from({ length: count }, (_, index) => [addDays(today(), -1 - index), 1]),
  ),
});
const attempt = (score: number) => ({
  startedAt: Date.now() - 600_000,
  state: "be" as const,
  questionIds: exam.map(({ id }) => id),
  answers: exam.map(({ correctIndex }, at) => (at < score ? correctIndex : (correctIndex + 1) % 4)),
  score,
  durationSec: 500,
});
const withExam = (score: number) => ({ ...daysBefore(3), attempts: [attempt(score)] });
const goTo = (page: "/" | "/practice" | "/progress" | "/test") => act(() => router.navigate(page));

describe("the rating window", () => {
  // First, because the phone is asked only once in the life of the app.
  test("the question for the reminder goes first, and then there is no window", async () => {
    const cardsByDay = { ...daysBefore(3).cardsByDay, [today()]: 1 };
    const { unmount } = await open("/test/results", { ...withExam(29), cardsByDay });
    await goTo("/"); // before the phone could ask
    await look(5000);
    expect(phone.questions).toBe(1);
    expect(reviews.asked).toBe(0);
    await goTo("/test");
    await look(5000);
    expect(reviews.asked).toBe(0);
    await unmount();
  });

  test("not over the result of a passed exam, but after a moment on the next calm screen", async () => {
    await open("/test/results", withExam(29));
    await look(10_000);
    await goTo("/progress");
    await look(10_000);
    expect(reviews.asked).toBe(0);
    await goTo("/");
    await wait(1400);
    expect(reviews.asked).toBe(0);
    await look(1000);
    expect(reviews.asked).toBe(1);
    expect(phone.questions).toBe(0);
    expect(mockStorage.saved.get("deutschpass.rating")).toBe(today());
    expect(mockStorage.saved.get("deutschpass.progress")).not.toContain("rating");
  });

  test("not in practice, and not if the user goes on at once", async () => {
    await open("/test/results", withExam(29));
    await goTo("/");
    await wait(1000);
    await goTo("/practice");
    await look(10_000);
    expect(reviews.asked).toBe(0);
  });

  test("not after a failed exam", async () => {
    await open("/test/results", withExam(16));
    await goTo("/");
    await look(5000);
    expect(reviews.asked).toBe(0);
  });

  test("not after a passed exam in the first days", async () => {
    await open("/test/results", { attempts: [attempt(33)] });
    await goTo("/");
    await look(5000);
    expect(reviews.asked).toBe(0);
  });

  test("not without a good moment", async () => {
    await open("/", withExam(29));
    await look(5000);
    expect(reviews.asked).toBe(0);
  });

  test.each([
    [5, 0], // a streak of 6
    [6, 1],
    [7, 0],
  ])("%i days before, and today's cards: %i window", async (count, asked) => {
    await open("/", daysBefore(count));
    await act(() => {
      startCardSession(deck.id, [deck.cards[0].id]);
      router.navigate(`/cards/${deck.id}`);
    });
    await wait();
    await press(button("Show answer"));
    await press(button("Yes"));
    screen.getByTestId("streak-moment");
    await look(10_000);
    expect(reviews.asked).toBe(0);
    await act(() => router.back());
    await look(3000);
    expect(reviews.asked).toBe(asked);
  });

  test("not after the user has recommended the app", async () => {
    await open("/test/results", withExam(29));
    await goTo("/progress");
    await press(button("Recommend to a friend"));
    expect(share).toHaveBeenCalledTimes(1);
    await goTo("/");
    await look(5000);
    expect(reviews.asked).toBe(0);
  });

  test("not after the user has written to us", async () => {
    jest.spyOn(Linking, "openURL").mockResolvedValue(true);
    await open("/test/results", withExam(29));
    await goTo("/progress");
    await press(button("Send feedback"));
    await goTo("/");
    await look(5000);
    expect(reviews.asked).toBe(0);
  });

  test("not over the list of states", async () => {
    await open("/test/results", withExam(29));
    await goTo("/test");
    await press(button("Choose your state"));
    screen.getByTestId("sheet");
    await look(5000);
    expect(reviews.asked).toBe(0);
  });
});

const TEXTS: Record<Language, { app: string[]; result: string[] }> = {
  tr: {
    app: [
      "Arkadaşına öner",
      `Almanya vatandaşlık testine ve Almanca B1 sınavına Deutschpass ile ücretsiz hazırlanabilirsin: ${SITE}/tr`,
    ],
    result: [
      "Sonucunu paylaş",
      `Vatandaşlık testi deneme sınavında 33 soruda 29 doğru yaptım. Sen de dene: ${SITE}/tr`,
    ],
  },
  en: {
    app: [
      "Recommend to a friend",
      `You can prepare for the German citizenship test and the B1 exam for free with Deutschpass: ${SITE}/en`,
    ],
    result: [
      "Share your result",
      `I got 29 out of 33 right in a practice test for German citizenship. Try it yourself: ${SITE}/en`,
    ],
  },
};

describe.each(["tr", "en"] as const)("sharing (%s)", (language) => {
  test("the app at the end of My progress, also for a new user", async () => {
    const [name, message] = TEXTS[language].app;
    setLanguage(language);
    await open("/progress");
    await press(button(name));
    expect(share.mock.calls).toEqual([[{ message }]]);
  });

  test("a passed exam, but not a failed one", async () => {
    const [name, message] = TEXTS[language].result;
    setLanguage(language);
    const { unmount } = await open("/test/results", withExam(29));
    await press(button(name));
    expect(share.mock.calls).toEqual([[{ message }]]);
    await unmount();
    await open("/test/results", withExam(16));
    expect(screen.queryByRole("button", { name })).toBeNull();
  });
});

describe("the link to the store", () => {
  test("not on an iPhone yet", async () => {
    await open("/progress");
    expect(screen.queryByRole("button", { name: "Rate the app" })).toBeNull();
    button("Recommend to a friend");
  });

  test("on Android, and not on Home", async () => {
    jest.replaceProperty(Platform, "OS", "android");
    const openUrl = jest.spyOn(Linking, "openURL").mockResolvedValue(true);
    const { unmount } = await open("/progress");
    await press(button("Rate the app"));
    expect(openUrl).toHaveBeenCalledWith("market://details?id=com.sdogantekin.deutschpass");
    await unmount();
    await open("/");
    expect(screen.queryByRole("button", { name: "Rate the app" })).toBeNull();
  });
});
