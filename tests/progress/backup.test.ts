import { afterEach, expect, test, vi } from "vitest";
import { backupName, readBackup, toBackup } from "../../src/progress/backup";
import { rateCard } from "../../src/b1/actions";
import { addDays } from "../../src/lib/day";
import { updateProgress } from "../../src/progress";
import { emptyProgress, parseProgress, type ExamAttempt, type Progress } from "../../src/progress/progress";
import { seededRandom } from "../fixtures/random";
import v1 from "../fixtures/progress-v1.json";
import v2 from "../fixtures/progress-v2.json";
import v3 from "../fixtures/progress-v3.json";
import saved from "../fixtures/progress-v4.json";

afterEach(() => {
  vi.useRealTimers();
});

const TODAY = "2026-12-25";
const NOW = new Date(`${TODAY}T12:00`).getTime();

const full = saved as unknown as Progress;
const exam: ExamAttempt = {
  startedAt: NOW,
  state: "be",
  questionIds: Array.from({ length: 33 }, (_, index) => `gen-${index}`),
  answers: [...Array(20).fill(0), ...Array(13).fill(null)],
  score: 20,
  durationSec: 3600,
};

/** A file whose progress is empty except for these fields. */
const fileWith = (fields: object, now = NOW) =>
  readBackup(toBackup({ ...emptyProgress(), ...fields }, TODAY), now);
const withExam = (fields: object) => fileWith({ attempts: [{ ...exam, ...fields }] });
const raw = (file: unknown) => readBackup(JSON.stringify(file), NOW).status;

test("the name of the file has the day", () => {
  expect(backupName(TODAY)).toBe("deutschpass-2026-12-25.json");
});

test("save and load gives the same progress, but without the running exam", () => {
  const running = { ...exam, flagged: [], position: 0 };
  const text = toBackup({ ...full, exam: running }, TODAY);

  expect(JSON.parse(text)).toMatchObject({ format: "deutschpass-progress", savedAt: TODAY });
  expect(text).not.toContain("flagged");
  expect(readBackup(text, NOW)).toEqual({
    status: "ok",
    progress: { ...full, exam: null },
    savedAt: TODAY,
  });
});

test("a running exam in a foreign file is not loaded", () => {
  const progress = { ...full, exam: { ...exam, flagged: [], position: 0 } };
  const read = readBackup(
    JSON.stringify({ format: "deutschpass-progress", savedAt: TODAY, progress }),
    NOW,
  );
  expect(read).toMatchObject({ status: "ok", progress: { exam: null } });
});

const V1 = {
  version: 1,
  state: "be",
  contentLanguage: null,
  results: { "gen-001": { correct: 1, wrong: 0, streak: 1 } },
  bookmarks: [],
  attempts: [],
  exam: null,
};
const V2 = {
  ...V1,
  version: 2,
  study: { scope: "general", positions: { general: 4, state: 0 } },
  cards: { "arbeit-001": { box: 2, due: TODAY } },
  newCardLimit: 5,
  cardDay: null,
};
const V3 = { ...V2, version: 3, cardsByDay: { [TODAY]: 1 } };

test.each([V1, V2, V3])("a file with version $version loads", (progress) => {
  const read = readBackup(
    JSON.stringify({ format: "deutschpass-progress", savedAt: TODAY, progress }),
    NOW,
  );
  expect(read).toMatchObject({
    status: "ok",
    progress: { ...emptyProgress(), ...progress, version: 4 },
  });
});

test("a newer version", () => {
  expect(raw({ format: "deutschpass-progress", savedAt: TODAY, progress: { version: 5 } })).toBe("newer");
});

test.each(["", "hello", "null", "5", "[]", "{}", '"text"', JSON.stringify(saved)])(
  "other texts are invalid: %.20s",
  (text) => expect(readBackup(text, NOW).status).toBe("invalid"),
);

test("other formats, no progress, and no version are invalid", () => {
  expect(raw({ format: "other", savedAt: TODAY, progress: saved })).toBe("invalid");
  expect(raw({ format: "deutschpass-progress", savedAt: TODAY })).toBe("invalid");
  expect(raw({ format: "deutschpass-progress", savedAt: TODAY, progress: {} })).toBe("invalid");
  expect(raw({ format: "deutschpass-progress", savedAt: TODAY, progress: { version: 0 } })).toBe("invalid");
});

test.each([undefined, "today", "2026-02-30", "2026-13-40"])("invalid day of the file: %s", (savedAt) => {
  expect(raw({ format: "deutschpass-progress", savedAt, progress: saved })).toBe("invalid");
});

test("one damaged field makes the file invalid", () => {
  expect(fileWith({ ...full, bookmarks: [5] }).status).toBe("invalid");
});

test("possible values at the limit load", () => {
  expect(withExam({}).status).toBe("ok");
  expect(withExam({ durationSec: 0, score: 0 }).status).toBe("ok");
  expect(
    fileWith({
      results: { a: { correct: 100_000, wrong: 100_000, streak: 100_000 } },
      cards: { a: { box: 5, due: "2027-01-25" } },
      cardDay: { day: TODAY, newCards: 100_000, streak: 100_000 },
      cardsByDay: { [TODAY]: 100_000 },
      tips: Object.fromEntries(Array.from({ length: 1000 }, (_, index) => [`lesson-${index}`, TODAY])),
      bookmarks: Array(1000).fill("gen-001"),
    }).status,
  ).toBe("ok");
});

test.each<[string, object]>([
  ["32 questions", { questionIds: exam.questionIds.slice(1), answers: exam.answers.slice(1), score: 0 }],
  ["the same question twice", { questionIds: ["gen-1", ...exam.questionIds.slice(1)] }],
  ["more points than answers", { score: 21 }],
  ["too long", { durationSec: 3601 }],
  ["a negative duration", { durationSec: -1 }],
  ["half a second", { durationSec: 0.5 }],
])("an impossible exam: %s", (_, fields) => {
  expect(withExam(fields).status).toBe("invalid");
});

const result = { correct: 0, wrong: 0, streak: 0 };
test.each<[string, object]>([
  ["box 6", { cards: { a: { box: 6, due: TODAY } } }],
  ["correct", { results: { a: { ...result, correct: 100_001 } } }],
  ["wrong", { results: { a: { ...result, wrong: 100_001 } } }],
  ["streak of answers", { results: { a: { ...result, streak: 100_001 } } }],
  ["new cards", { cardDay: { day: TODAY, newCards: 100_001, streak: 1 } }],
  ["streak of days", { cardDay: { day: TODAY, newCards: 1, streak: 100_001 } }],
  ["cards on a day", { cardsByDay: { [TODAY]: 100_001 } }],
  ["due on a day that does not exist", { cards: { a: { box: 5, due: "2026-13-40" } } }],
  ["a lesson on a day that does not exist", { tips: { satzbau: "2026-13-40" } }],
  ["a lesson with a strange name", { tips: { "Satzbau 1": TODAY } }],
  ["a lesson with a very long name", { tips: { ["a".repeat(101)]: TODAY } }],
  ["1001 lessons", { tips: Object.fromEntries(Array.from({ length: 1001 }, (_, index) => [`a${index}`, TODAY])) }],
  ["1001 bookmarks", { bookmarks: Array(1001).fill("gen-001") }],
  ["place in the questions", { study: { scope: "state", positions: { general: 0, state: 100_001 } } }],
])("an impossible value: %s", (_, fields) => {
  expect(fileWith(fields).status).toBe("invalid");
});

// A file that the app wrote must always load, also if the clock of the device was wrong.

test("days after today become today, and nothing else changes", () => {
  const progress: Progress = {
    ...full,
    attempts: [
      exam,
      { ...exam, startedAt: Date.UTC(2030, 0) },
      { ...exam, startedAt: Date.UTC(10_000, 0) },
    ],
    cards: {
      a: { box: 5, due: "2027-01-25" }, // 31 days
      b: { box: 5, due: "2027-01-26" },
      c: { box: 1, due: "2020-01-01" },
    },
    cardDay: { day: "2030-01-01", newCards: 3, streak: 4 },
    cardsByDay: { "2026-12-24": 9, [TODAY]: 4, "2026-12-26": 7, "2030-01-01": 5 },
    tips: { satzbau: "2026-12-26", passiv: "2026-12-24" },
  };
  expect(readBackup(toBackup(progress, "2030-01-01"), NOW)).toEqual({
    status: "ok",
    savedAt: TODAY,
    progress: {
      ...progress,
      attempts: [exam, { ...exam, startedAt: NOW - 1 }, { ...exam, startedAt: NOW }],
      cards: {
        a: { box: 5, due: "2027-01-25" },
        b: { box: 5, due: TODAY },
        c: { box: 1, due: "2020-01-01" },
      },
      cardDay: { day: TODAY, newCards: 3, streak: 4 },
      cardsByDay: { "2026-12-24": 9, [TODAY]: 7 },
      tips: { satzbau: TODAY, passiv: "2026-12-24" },
    },
  });
});

test("cards rated with a clock in 2030 load after the clock is right again", () => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2030-01-01T12:00") });
  updateProgress(() => full);
  const wrong = rateCard("bildung-040", "good");
  expect(wrong.cards["bildung-040"].due > "2030").toBe(true);

  const read = readBackup(toBackup(wrong, "2030-01-01"), NOW);
  expect(read).toMatchObject({
    status: "ok",
    progress: { cards: { "bildung-040": { due: TODAY } }, results: full.results },
  });
});

test.each([v1, v2, v3, saved])("saved data of version $version can be saved and loaded", (old) => {
  const parsed = parseProgress(JSON.stringify(old));
  if (parsed.status !== "ok") throw new Error("newer");
  expect(parsed.damaged).toBe(false);
  expect(readBackup(toBackup(parsed.progress, TODAY), NOW).status).toBe("ok");
});

test("any saved data with values that the app writes can be saved and loaded", () => {
  const random = seededRandom(7);
  const int = (max: number) => Math.floor(random() * (max + 1));
  // From about 1990 to 2063, so many days are in the future.
  const day = () => addDays(TODAY, int(27_000) - 13_500);
  const some = <T>(make: (index: number) => T) => Array.from({ length: int(5) }, (_, index) => make(index));

  for (let round = 0; round < 500; round++) {
    const answers = exam.questionIds.map(() => (random() < 0.2 ? null : int(3)));
    const base = { state: "be" as const, questionIds: exam.questionIds, answers };
    const startedAt = () => NOW + (int(2000) - 1000) * 1e9 + 1e8; // never just now
    const progress: Progress = {
      version: 4,
      state: random() < 0.5 ? null : "by",
      contentLanguage: random() < 0.5 ? null : "de_en",
      results: Object.fromEntries(
        some((index) => [`gen-${index}`, { correct: int(99), wrong: int(99), streak: int(99) }]),
      ),
      bookmarks: some((index) => `gen-${index}`),
      attempts: some(() => ({
        ...base,
        startedAt: startedAt(),
        score: int(answers.filter((answer) => answer !== null).length),
        durationSec: int(3600),
      })),
      exam: random() < 0.5 ? null : { ...base, startedAt: startedAt(), flagged: [], position: int(32) },
      study: { scope: "state", positions: { general: int(299), state: int(9) } },
      cards: Object.fromEntries(
        some((index) => [`arbeit-${index}`, { box: (int(4) + 1) as 1 | 2 | 3 | 4 | 5, due: day() }]),
      ),
      newCardLimit: 10,
      cardDay: random() < 0.5 ? null : { day: day(), newCards: int(50), streak: int(400) + 1 },
      cardsByDay: Object.fromEntries(some(() => [day(), int(80) + 1])),
      tips: Object.fromEntries(some((index) => [`lesson-${index}`, day()])),
    };
    const text = JSON.stringify(progress);
    expect(parseProgress(text)).toMatchObject({ status: "ok", damaged: false });

    const read = readBackup(toBackup(progress, day()), NOW);
    if (read.status !== "ok") throw new Error(text);
    // All days are possible now, so a second copy is the same.
    expect(readBackup(toBackup(read.progress, TODAY), NOW)).toMatchObject({ progress: read.progress });
    expect(new Set(read.progress.attempts.map((attempt) => attempt.startedAt)).size).toBe(
      new Set(progress.attempts.map((attempt) => attempt.startedAt)).size,
    );
  }
});
