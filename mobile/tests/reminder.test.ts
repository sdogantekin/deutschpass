import { runInThisContext } from "node:vm";
import * as ReactNative from "react-native";
import type { Language } from "../../src/i18n/language";
import { addDays } from "../../src/lib/day";
import type { ExamAttempt, Progress } from "../../src/progress";
import { emptyProgress } from "../../src/progress/progress";
import { createFakeStorage } from "./fake-storage";
import type { phone as Phone } from "./fake-notifications";

const mockStorage = createFakeStorage();
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  get default() {
    return mockStorage;
  },
}));

// Loading the real one again and again prints warnings.
jest.mock("expo-localization", () => ({ getLocales: () => [] }));

const mockConstants = {
  executionEnvironment: "standalone",
  expoConfig: { android: { package: "com.sdogantekin.deutschpass" } },
};
jest.mock("expo-constants", () => ({
  __esModule: true,
  default: mockConstants,
  ExecutionEnvironment: { StoreClient: "storeClient" },
}));

// Read once: after resetModules, React Native would give new ones.
const { AppState, Linking, Platform } = ReactNative;

const KEY = "deutschpass.reminder";
const TODAY = "2026-12-25";

type Reminder = typeof import("../src/reminder");
let reminder: Reminder;
let phone: typeof Phone;
let openSettings: jest.SpyInstance;
let sendIntent: jest.SpyInstance;

/** Starts the app anew. What is on the phone stays. */
function start() {
  const before = phone;
  jest.resetModules();
  jest.doMock("react-native", () => ({ AppState, Linking, Platform }));
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  reminder = require("../src/reminder");
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  phone = require("./fake-notifications").phone;
  if (before) {
    const { scheduled, status, canAskAgain, answer, questions, channels } = before;
    Object.assign(phone, { scheduled, status, canAskAgain, answer, questions, channels });
  }
}

const at = (time: string) => jest.setSystemTime(new Date(time));
const practiced = (...days: string[]): Progress => ({
  ...emptyProgress(),
  cardsByDay: Object.fromEntries(days.map((day) => [day, 1])),
});
const learn = (progress: Progress, language: Language = "en") =>
  reminder.rememberLearner(progress, language);
const days = () => phone.times().map((time) => time.slice(0, 10));
const daysFrom = (first: string, count: number) =>
  Array.from({ length: count }, (_, index) => addDays(first, index));
const afterRemovals = () => new Promise((resolve) => setTimeout(resolve, 100));
const saved = () => JSON.parse(mockStorage.saved.get(KEY) ?? "null");
const setOs = (os: "ios" | "android") => jest.replaceProperty(Platform, "OS", os);

/** Jest keeps its own copy of process.env, but only the real one moves the clock. */
const setZone = (zone: string | undefined) =>
  runInThisContext(
    zone ? `process.env.TZ = ${JSON.stringify(zone)}` : "delete process.env.TZ",
  );
const ownZone = process.env.TZ;

/** A phone on which the system was asked and said yes. */
async function allow() {
  mockStorage.saved.set(KEY, JSON.stringify({ isOn: true, isAsked: true }));
  phone.status = "granted";
  start();
}

beforeEach(() => {
  jest.useFakeTimers({ doNotFake: ["setImmediate", "setTimeout"], now: new Date(`${TODAY}T12:00`) });
  AppState.currentState = "active";
  setOs("ios");
  openSettings = jest.spyOn(Linking, "openSettings");
  openSettings.mockReset().mockResolvedValue(undefined);
  sendIntent = jest.spyOn(Linking, "sendIntent");
  sendIntent.mockReset().mockResolvedValue(undefined);
  mockConstants.executionEnvironment = "standalone";
  mockStorage.saved.clear();
  mockStorage.isBroken = false;
  start();
  phone.reset();
});

afterEach(() => {
  setZone(ownZone);
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe("the days", () => {
  beforeEach(allow);

  test("not practiced yet: today at 19:00 and the 13 days after it", async () => {
    learn(practiced("2026-12-24"));
    await reminder.planReminders();
    expect(phone.times()).toEqual(daysFrom(TODAY, 14).map((day) => `${day} 19:00`));
  });

  test("practiced today: from tomorrow on", async () => {
    learn(practiced(TODAY));
    await reminder.planReminders();
    expect(days()).toEqual(daysFrom("2026-12-26", 13));
  });

  test("a new lesson counts like a card, but a loaded answer does not", async () => {
    learn({ ...emptyProgress(), tips: { a: TODAY } });
    await reminder.planReminders();
    expect(days()).not.toContain(TODAY);
    learn({ ...emptyProgress(), results: { "gen-001": { correct: 1, wrong: 0, streak: 1 } } });
    await reminder.planReminders();
    expect(days()).toContain(TODAY);
  });

  test("practice that the progress does not know: no reminder today, also after a restart", async () => {
    learn(emptyProgress());
    reminder.markPractice();
    await reminder.planReminders();
    expect(days()).toEqual(daysFrom("2026-12-26", 13));
    start();
    learn(emptyProgress());
    await reminder.planReminders();
    expect(days()).toEqual(daysFrom("2026-12-26", 13));
    at("2026-12-26T12:00");
    await reminder.planReminders();
    expect(days()).toContain("2026-12-26");
  });

  test.each([
    ["today", `${TODAY}T10:00`, false],
    ["yesterday, while the app was closed", "2026-12-24T20:00", true],
    ["today, started yesterday", "2026-12-24T23:30", false],
  ])("an exam that ended %s", async (_name, startedAt, isComing) => {
    learn(emptyProgress());
    reminder.markExam({
      startedAt: new Date(startedAt).getTime(),
      durationSec: 3600,
    } as ExamAttempt);
    await reminder.planReminders();
    expect(days().includes(TODAY)).toBe(isComing);
  });

  test.each([
    ["18:59:59", true],
    ["19:00:00", false],
    ["23:59:59", false],
  ])("at %s, today still comes: %s", async (time, isComing) => {
    at(`${TODAY}T${time}`);
    learn(emptyProgress());
    await reminder.planReminders();
    expect(days().includes(TODAY)).toBe(isComing);
    expect(days().at(-1)).toBe("2027-01-07");
  });

  test.each(["ios", "android"] as const)("over the end of a year and a month (%s)", async (os) => {
    setOs(os);
    at("2028-02-20T20:00");
    learn(emptyProgress());
    await reminder.planReminders();
    expect(days()).toEqual(daysFrom("2028-02-21", 13));
    expect(days()).toContain("2028-02-29");
    at("2026-12-25T20:00");
    await reminder.planReminders();
    expect(days().slice(5, 8)).toEqual(["2026-12-31", "2027-01-01", "2027-01-02"]);
  });

  test.each([
    ["Europe/Berlin", "2027-03-20", "2027-03-28", 23],
    ["Europe/Berlin", "2026-10-20", "2026-10-25", 25],
    ["America/New_York", "2027-03-10", "2027-03-14", 23],
  ])("19:00 stays 19:00 when the clocks change: %s, %s", async (zone, first, change, hours) => {
    setZone(zone);
    setOs("android"); // with moments, not with hours
    at(`${first}T12:00`);
    learn(emptyProgress());
    await reminder.planReminders();
    expect(phone.times()).toEqual(daysFrom(first, 14).map((day) => `${day} 19:00`));
    const moment = (day: string) =>
      phone.scheduled.find(({ identifier }) => identifier.endsWith(day))!.trigger.date.getTime();
    expect((moment(change) - moment(addDays(change, -1))) / 3_600_000).toBe(hours);
  });

  test("after a trip, the next plan is for the new time zone", async () => {
    setZone("Europe/Berlin");
    setOs("android");
    at("2027-01-10T17:30:00Z"); // 18:30
    learn(emptyProgress());
    await reminder.planReminders();
    expect(phone.scheduled[0].trigger.date.toISOString()).toBe("2027-01-10T18:00:00.000Z");
    setZone("Asia/Tokyo"); // 2:30 on the next day
    await reminder.planReminders();
    expect(phone.times()[0]).toBe("2027-01-11 19:00");
    expect(phone.scheduled).toHaveLength(14);
  });
});

describe("the plans", () => {
  beforeEach(allow);

  test("many at the same time: each day once, by the newest progress and language", async () => {
    learn(emptyProgress());
    const first = reminder.planReminders();
    const second = reminder.planReminders();
    learn(practiced(TODAY), "tr");
    await Promise.all([first, second, reminder.planReminders()]);
    expect(days()).toEqual(daysFrom("2026-12-26", 13));
    expect(new Set(phone.scheduled.map(({ content }) => content.title)).size).toBe(1);
    expect(phone.scheduled[0].content.title).toMatch(/çalışalım/);
  });

  test("turned off while a plan is made: nothing is left", async () => {
    learn(emptyProgress());
    void reminder.planReminders();
    while (phone.scheduled.length < 3) await null;
    await reminder.setReminder(false);
    expect(phone.scheduled).toEqual([]);
    start();
    learn(emptyProgress());
    await reminder.planReminders();
    expect(phone.scheduled).toEqual([]);
    await reminder.setReminder(true);
    expect(phone.scheduled).toHaveLength(14);
    expect(phone.questions).toBe(0);
  });

  test("the permission is taken away later: no reminder, no question", async () => {
    learn(practiced(TODAY));
    await reminder.planReminders();
    phone.status = "denied";
    phone.canAskAgain = false;
    await reminder.planReminders();
    await reminder.askAfterPractice();
    expect(phone.scheduled).toEqual([]);
    expect(phone.questions).toBe(0);
  });

  test("a fault of the package throws nothing, and the next plan works", async () => {
    learn(emptyProgress());
    phone.isBroken = true;
    await reminder.planReminders();
    await reminder.setReminder(true);
    expect(() => reminder.onReminderTap(() => {})()).not.toThrow();
    phone.isBroken = false;
    await reminder.planReminders();
    expect(phone.scheduled).toHaveLength(14);
  });

  test("Android: the channel has a name in the language of the app", async () => {
    setOs("android");
    learn(emptyProgress());
    await reminder.planReminders();
    expect(phone.channels.get("reminder")?.name).toBe("Daily reminder");
    expect(phone.scheduled[0].trigger.channelId).toBe("reminder");
    learn(emptyProgress(), "tr");
    await reminder.planReminders();
    expect([...phone.channels.values()].map(({ name }) => name)).toEqual(["Günlük hatırlatma"]);
  });

  test("Android: a channel that the user turned off counts as forbidden", async () => {
    setOs("android");
    learn(emptyProgress());
    phone.channels.set("reminder", { name: "", importance: 2 });
    await reminder.planReminders();
    expect(phone.scheduled).toEqual([]);
    await reminder.setReminder(true);
    expect(sendIntent).toHaveBeenCalledTimes(1);
  });

  // As seen on an iPhone: "canceled" comes before the old ones are gone.
  test("a new plan loses no day", async () => {
    learn(emptyProgress());
    for (let number = 0; number < 3; number++) {
      await reminder.planReminders();
      await afterRemovals();
      expect(days()).toEqual(daysFrom(TODAY, 14));
    }
    expect(phone.cancels).toBe(0);
  });

  test("turned off and on again quickly: no day is lost", async () => {
    learn(emptyProgress());
    await reminder.planReminders();
    void reminder.setReminder(false);
    await reminder.setReminder(true);
    void reminder.setReminder(false);
    await afterRemovals();
    await reminder.setReminder(true);
    await afterRemovals();
    expect(days().sort()).toEqual(daysFrom(TODAY, 14));
  });

  test("only what is no longer wanted is canceled, also something from before", async () => {
    learn(emptyProgress());
    await reminder.planReminders();
    phone.scheduled.push({ ...phone.scheduled[0], identifier: "other" });
    learn(practiced(TODAY));
    await reminder.planReminders();
    expect(phone.cancels).toBe(2);
    expect(days()).toEqual(daysFrom("2026-12-26", 13));
  });

  test("a reminder that the phone lost is added, but not forever", async () => {
    learn(emptyProgress());
    phone.loses = 20; // all of the first round, and some of the second one
    await reminder.planReminders();
    expect(days().sort()).toEqual(daysFrom(TODAY, 14));
    phone.scheduled = [];
    phone.loses = Infinity;
    await reminder.planReminders(); // comes to an end
    expect(phone.scheduled).toEqual([]);
  });
});

describe("the question of the system", () => {
  test("nothing is planned before it, even if the system allows it (Android 12)", async () => {
    phone.status = "granted";
    learn(emptyProgress());
    await reminder.planReminders();
    expect(phone.scheduled).toEqual([]);
  });

  test.each<[string, () => void]>([
    ["nothing was practiced", () => learn(emptyProgress())],
    ["only another day was practiced", () => learn(practiced("2026-12-24"))],
    [
      "an exam is running",
      () => learn({ ...practiced(TODAY), exam: {} as NonNullable<Progress["exam"]> }),
    ],
    [
      "the app is not in front",
      () => {
        learn(practiced(TODAY));
        AppState.currentState = "background";
      },
    ],
  ])("does not come if %s", async (_name, prepare) => {
    prepare();
    await reminder.askAfterPractice();
    expect(phone.questions).toBe(0);
    expect(saved()).toBeNull();
  });

  test("comes once, also after a restart, and then the reminders are planned", async () => {
    learn(practiced(TODAY));
    await Promise.all([reminder.askAfterPractice(), reminder.askAfterPractice()]);
    expect(phone.questions).toBe(1);
    expect(days()).toEqual(daysFrom("2026-12-26", 13));
    start();
    learn(practiced(TODAY));
    await reminder.askAfterPractice();
    expect(phone.questions).toBe(1);
  });

  test("comes also after practice that the progress does not know", async () => {
    learn(emptyProgress());
    reminder.markPractice();
    await reminder.askAfterPractice();
    expect(phone.questions).toBe(1);
  });

  test("refused: no reminder and no second question, and the switch opens the settings", async () => {
    phone.answer = "denied";
    learn(practiced(TODAY));
    await reminder.askAfterPractice();
    start();
    learn(practiced(TODAY));
    await reminder.askAfterPractice();
    expect(phone.questions).toBe(1);
    expect(phone.scheduled).toEqual([]);

    await reminder.setReminder(true);
    expect(openSettings).toHaveBeenCalledTimes(1);
    expect(phone.questions).toBe(1);
    phone.status = "granted"; // in the settings
    await reminder.planReminders(); // back in the app
    expect(phone.scheduled).toHaveLength(13);
  });

  test("Android can ask again after a no, but the app does not", async () => {
    setOs("android");
    phone.answer = "denied";
    learn(practiced(TODAY));
    await reminder.askAfterPractice();
    phone.canAskAgain = true;
    await reminder.setReminder(true);
    expect(phone.questions).toBe(1);
    expect(sendIntent.mock.calls).toEqual([
      [
        "android.settings.APP_NOTIFICATION_SETTINGS",
        [{ key: "android.provider.extra.APP_PACKAGE", value: "com.sdogantekin.deutschpass" }],
      ],
    ]);
    expect(openSettings).not.toHaveBeenCalled();

    sendIntent.mockRejectedValue(new Error("No such page"));
    await reminder.setReminder(true);
    expect(openSettings).toHaveBeenCalledTimes(1);
    mockConstants.executionEnvironment = "storeClient"; // has another package name
    await reminder.setReminder(true);
    expect(sendIntent).toHaveBeenCalledTimes(2);
    expect(openSettings).toHaveBeenCalledTimes(2);
  });

  test("turned on before the question: the system asks, and never again", async () => {
    setOs("android");
    phone.status = "denied"; // Android says so before the question
    learn(emptyProgress());
    await reminder.setReminder(true);
    expect(phone.questions).toBe(1);
    expect(phone.hadChannel).toBe(true); // else Android 13 shows no question
    expect(sendIntent).not.toHaveBeenCalled();
    expect(phone.scheduled).toHaveLength(14);
    learn(practiced(TODAY));
    await reminder.askAfterPractice();
    expect(phone.questions).toBe(1);
  });

  test("a fault while asking leads to no second question", async () => {
    learn(practiced(TODAY));
    phone.isBroken = true;
    await reminder.askAfterPractice();
    phone.isBroken = false;
    await reminder.askAfterPractice();
    expect(phone.questions).toBe(0);
  });

  test("not known if it was asked: no question", async () => {
    mockStorage.saved.set(KEY, "{");
    start();
    learn(practiced(TODAY));
    await reminder.askAfterPractice();
    expect(phone.questions).toBe(0);
  });
});

test("only what the reminder needs is saved, under a key of their own", async () => {
  learn(practiced(TODAY));
  await reminder.askAfterPractice();
  await reminder.setReminder(false);
  expect([...mockStorage.saved.keys()]).toEqual([KEY]);
  expect(saved()).toEqual({ isOn: false, isAsked: true, practicedOn: null });
});

test.each(["en", "tr"] as const)("the text has no dashes and nothing about the user (%s)", async (language) => {
  await allow();
  learn(practiced("2026-12-24"), language);
  await reminder.planReminders();
  for (const { content } of phone.scheduled) {
    expect(Object.keys(content)).toEqual(["title", "body"]); // no badge, the default sound
    expect(content.title + content.body).not.toMatch(/[—–\d]/);
  }
});
