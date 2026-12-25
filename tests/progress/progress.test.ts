import { expect, test } from "vitest";
import {
  emptyProgress,
  migrate,
  parseProgress,
} from "../../src/progress/progress";
import { fullProgress } from "../fixtures/progress";
import progressV2 from "../fixtures/progress-v2.json";
import progressV3 from "../fixtures/progress-v3.json";

const parse = (value: unknown) => parseProgress(JSON.stringify(value));

test.each([
  ["empty", emptyProgress()],
  ["full", fullProgress()],
])("valid %s progress is read unchanged", (_, progress) => {
  expect(parse(progress)).toEqual({ status: "ok", progress, damaged: false });
});

test.each([
  ["no JSON", "{oops"],
  ["an empty text", ""],
  ["null", "null"],
  ["a list", "[]"],
  ["no version", JSON.stringify({ ...fullProgress(), version: undefined })],
  ["a version as text", JSON.stringify({ ...fullProgress(), version: "1" })],
  ["a broken version", JSON.stringify({ ...fullProgress(), version: 1.5 })],
  ["an unknown old version", JSON.stringify({ ...fullProgress(), version: 0 })],
])("%s falls back to empty progress", (_, raw) => {
  expect(parseProgress(raw)).toEqual({
    status: "ok",
    progress: emptyProgress(),
    damaged: true,
  });
});

const exam = fullProgress().exam;
const attempt = fullProgress().attempts[0];
const card = fullProgress().cards["behoerden-001"];
const cardDay = fullProgress().cardDay;

test.each([
  ["state", "xx"],
  ["state", undefined],
  ["contentLanguage", "tr"],
  ["results", null],
  ["results", []],
  ["results", { "gen-001": null }],
  ["results", { "gen-001": { correct: "2", wrong: 1, streak: 1 } }],
  ["results", { "gen-001": { correct: 2, wrong: -1, streak: 1 } }],
  ["results", { "gen-001": { correct: 2, wrong: 1 } }],
  ["bookmarks", "gen-001"],
  ["bookmarks", ["gen-001", 2]],
  ["attempts", {}],
  ["attempts", [attempt, null]],
  ["attempts", [{ ...attempt, startedAt: 1e300 }]],
  ["attempts", [{ ...attempt, state: "xx" }]],
  ["attempts", [{ ...attempt, score: null }]],
  ["attempts", [{ ...attempt, durationSec: null }]],
  ["exam", undefined],
  ["exam", "running"],
  ["exam", { ...exam, startedAt: "now" }],
  ["exam", { ...exam, state: null }],
  ["exam", { ...exam, questionIds: [1, 2] }],
  ["exam", { ...exam, answers: null }],
  ["exam", { ...exam, answers: [null] }],
  ["exam", { ...exam, answers: [null, 4] }],
  ["exam", { ...exam, flagged: null }],
  ["exam", { ...exam, position: 2 }],
  ["exam", { ...exam, position: -1 }],
  ["exam", { ...exam, questionIds: [], answers: [], position: 0 }],
  ["study", undefined],
  ["study", null],
  ["study", { scope: "mixed", positions: { general: 1, state: 1 } }],
  ["study", { scope: "state" }],
  ["study", { scope: "state", positions: { general: 1 } }],
  ["study", { scope: "state", positions: { general: -1, state: 1 } }],
  ["study", { scope: "state", positions: { general: 1, state: 1.5 } }],
  ["cards", undefined],
  ["cards", []],
  ["cards", { "behoerden-001": null }],
  ["cards", { "behoerden-001": card, "behoerden-002": { ...card, box: 0 } }],
  ["cards", { "behoerden-001": { ...card, box: 6 } }],
  ["cards", { "behoerden-001": { ...card, box: 1.5 } }],
  ["cards", { "behoerden-001": { ...card, box: "1" } }],
  ["cards", { "behoerden-001": { box: 1 } }],
  ["cards", { "behoerden-001": { ...card, due: "2026-02-30" } }],
  ["newCardLimit", undefined],
  ["newCardLimit", 0],
  ["newCardLimit", 15],
  ["newCardLimit", "20"],
  ["cardDay", undefined],
  ["cardDay", "2026-12-23"],
  ["cardDay", { ...cardDay, day: "2026-02-30" }],
  ["cardDay", { ...cardDay, newCards: -1 }],
  ["cardDay", { ...cardDay, streak: 0 }],
  ["cardDay", { ...cardDay, streak: null }],
  ["cardsByDay", undefined],
  ["cardsByDay", null],
  ["cardsByDay", [14]],
  ["cardsByDay", { "2026-12-22": 14, "2026-02-30": 5 }],
  ["cardsByDay", { "2026-12-22": 14, today: 5 }],
  ["cardsByDay", { "2026-12-22": 0 }],
  ["cardsByDay", { "2026-12-22": -1 }],
  ["cardsByDay", { "2026-12-22": 1.5 }],
  ["cardsByDay", { "2026-12-22": "14" }],
  ["cardsByDay", { "2026-12-22": null }],
  ["tips", undefined],
  ["tips", []],
  ["tips", { satzbau: true }],
  ["tips", { satzbau: "2026-12-23", sprechen: "2026-02-30" }],
] as const)("an invalid %s falls back alone: %j", (field, value) => {
  expect(parse({ ...fullProgress(), [field]: value })).toEqual({
    status: "ok",
    progress: { ...fullProgress(), [field]: emptyProgress()[field] },
    damaged: true,
  });
});

test("data of a newer version is recognized and not interpreted", () => {
  expect(parse({ version: 5, anything: true })).toEqual({ status: "newer" });
});

test("migration runs each missing step once and in order", () => {
  const steps = {
    1: () => {
      throw new Error("too old");
    },
    2: (data: Record<string, unknown>) => ({ ...data, log: [data.version] }),
    3: (data: Record<string, unknown>) => ({
      ...data,
      log: [...(data.log as unknown[]), data.version],
    }),
    4: () => {
      throw new Error("too new");
    },
  };

  expect(migrate({ version: 2, kept: "yes" }, steps, 4)).toEqual({
    version: 4,
    kept: "yes",
    log: [2, 3],
  });
  expect(migrate({ version: 4 }, steps, 4)).toEqual({ version: 4 });
});

test("old data is migrated on reading", () => {
  const { bookmarks, ...rest } = fullProgress();
  const old = JSON.stringify({ ...rest, version: 1, marked: bookmarks });

  expect(
    parseProgress(old, {
      1: ({ marked, ...data }) => ({ ...data, bookmarks: marked }),
      2: (data) => data,
      3: (data) => data,
    }),
  ).toEqual({ status: "ok", progress: fullProgress(), damaged: false });
});

test("a full version 1 is migrated without loss, and gets the defaults", () => {
  // Written out, because later versions change the fixture but not this data.
  const version1 = {
    state: "be",
    contentLanguage: "de_tr",
    results: {
      "gen-001": { correct: 2, wrong: 1, streak: 1 },
      "be-003": { correct: 0, wrong: 4, streak: 0 },
    },
    bookmarks: ["gen-002", "be-001"],
    attempts: [
      {
        startedAt: 1_700_000_000_000,
        state: "by",
        questionIds: ["gen-001", "by-001"],
        answers: [0, null],
        score: 1,
        durationSec: 61,
      },
    ],
    exam: {
      startedAt: 1_800_000_000_000,
      state: "be",
      questionIds: ["gen-003", "be-002"],
      answers: [null, 3],
      flagged: ["gen-003"],
      position: 1,
    },
  };

  expect(parse({ version: 1, ...version1 })).toEqual({
    status: "ok",
    progress: {
      ...version1,
      version: 4,
      study: { scope: "general", positions: { general: 0, state: 0 } },
      cards: {},
      newCardLimit: 10,
      cardDay: null,
      cardsByDay: {},
      tips: {},
    },
    damaged: false,
  });
});

test("a full version 2 is migrated without loss, and no numbers are made up", () => {
  const { version, ...version2 } = progressV2;
  expect(version).toBe(2);
  expect(Object.keys(version2.cards).length).toBeGreaterThan(0);
  expect(parse(progressV2)).toEqual({
    status: "ok",
    progress: { ...version2, version: 4, cardsByDay: {}, tips: {} },
    damaged: false,
  });
});

// progress-v3.json was saved by the app before the exercises (commit 7cc9883), which
// went on from progress-v2.json: 7 cards and 3 practice questions on 2026-12-24.
test("a full version 3 with cards, a streak, and test results is migrated without loss", () => {
  const { version, ...version3 } = progressV3;
  expect(version).toBe(3);
  expect(version3.cardDay.streak).toBe(3);
  expect(parse(progressV3)).toEqual({
    status: "ok",
    progress: { ...version3, version: 4, tips: {} },
    damaged: false,
  });
});

// Also from the four ratings before D64.
test.each([2, 3, 4])("cards in all boxes of version %i load unchanged", (version) => {
  const cards = Object.fromEntries(
    [1, 2, 3, 4, 5].map((box) => [`alltag-00${box}`, { box, due: `2026-12-2${box}` }]),
  );
  expect(parse({ ...emptyProgress(), version, cards })).toEqual({
    status: "ok",
    progress: { ...emptyProgress(), cards },
    damaged: false,
  });
});

test("a field of version 3 in data of version 2 is not trusted", () => {
  expect(parse({ ...progressV2, cardsByDay: { "2026-12-23": 99 } })).toEqual(
    parse(progressV2),
  );
});

test("a damaged field of version 1 falls back alone during the migration", () => {
  const old = { ...emptyProgress(), version: 1, results: "broken", state: "be" };
  expect(parse(old)).toEqual({
    status: "ok",
    progress: { ...emptyProgress(), state: "be" },
    damaged: true,
  });
});

test("a migration step that fails counts as damaged data", () => {
  const steps = {
    0: () => {
      throw new Error("step");
    },
  };
  expect(parseProgress('{"version":0}', steps)).toEqual({
    status: "ok",
    progress: emptyProgress(),
    damaged: true,
  });
});
