import { expect, test } from "vitest";
import {
  emptyProgress,
  migrate,
  parseProgress,
} from "../../src/progress/progress";
import { fullProgress } from "../fixtures/progress";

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
] as const)("an invalid %s falls back alone: %j", (field, value) => {
  expect(parse({ ...fullProgress(), [field]: value })).toEqual({
    status: "ok",
    progress: { ...fullProgress(), [field]: emptyProgress()[field] },
    damaged: true,
  });
});

test("data of a newer version is recognized and not interpreted", () => {
  expect(parse({ version: 2, anything: true })).toEqual({ status: "newer" });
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
  const old = JSON.stringify({ ...rest, version: 0, marked: bookmarks });

  expect(
    parseProgress(old, {
      0: ({ marked, ...data }) => ({ ...data, bookmarks: marked }),
    }),
  ).toEqual({ status: "ok", progress: fullProgress(), damaged: false });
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
