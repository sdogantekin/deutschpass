import { STATE_CODES, type StateCode } from "../citizenship/question";

export type ContentLanguage = "de" | "de_tr" | "de_en";

export type QuestionResult = { correct: number; wrong: number; streak: number };

export type RunningExam = {
  startedAt: number; // ms since epoch, also the identity of the exam
  state: StateCode;
  questionIds: string[]; // 33
  answers: (number | null)[]; // same order, index into Question.answers
  flagged: string[]; // question ids
  position: number; // question on screen, 0 to 32
};

export type ExamAttempt = {
  startedAt: number;
  state: StateCode;
  questionIds: string[];
  answers: (number | null)[];
  score: number;
  durationSec: number; // rounded down (D27)
};

// Every change of this shape raises the version and adds a migration step (D21).
export type Progress = {
  version: 1;
  state: StateCode | null;
  contentLanguage: ContentLanguage | null; // null: not chosen yet
  results: Record<string, QuestionResult>; // by question id
  bookmarks: string[];
  attempts: ExamAttempt[]; // oldest first
  exam: RunningExam | null;
};

type Data = Record<string, unknown>;

/** steps[n] turns data of version n into version n + 1. */
export type MigrationSteps = Record<number, (data: Data) => Data>;

export type ParsedProgress =
  | { status: "ok"; progress: Progress; damaged: boolean }
  | { status: "newer" };

const VERSION = 1;
const STEPS: MigrationSteps = {};

const CONTENT_LANGUAGES: readonly unknown[] = [
  "de",
  "de_tr",
  "de_en",
] satisfies ContentLanguage[];

const MAX_DATE_MS = 8.64e15; // formatting a later date throws

export function emptyProgress(): Progress {
  return {
    version: VERSION,
    state: null,
    contentLanguage: null,
    results: {},
    bookmarks: [],
    attempts: [],
    exam: null,
  };
}

/** Throws if a step is missing. */
export function migrate(
  data: Data,
  steps: MigrationSteps,
  targetVersion: number,
): Data {
  let current = data;
  for (let version = Number(data.version); version < targetVersion; version++) {
    current = { ...steps[version](current), version: version + 1 };
  }
  return current;
}

/** Never throws. Invalid fields get their default, and `damaged` is then true. */
export function parseProgress(raw: string, steps = STEPS): ParsedProgress {
  const empty = emptyProgress();
  let data: Data;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed) || !Number.isInteger(parsed.version)) {
      return { status: "ok", progress: empty, damaged: true };
    }
    if (Number(parsed.version) > VERSION) return { status: "newer" };
    data = migrate(parsed, steps, VERSION);
  } catch {
    return { status: "ok", progress: empty, damaged: true };
  }

  let damaged = false;
  function field<K extends keyof Progress>(
    key: K,
    isValid: (value: unknown) => boolean,
  ): Progress[K] {
    if (isValid(data[key])) return data[key] as Progress[K];
    damaged = true;
    return empty[key];
  }

  const progress: Progress = {
    version: VERSION,
    state: field("state", (value) => value === null || isStateCode(value)),
    contentLanguage: field(
      "contentLanguage",
      (value) => value === null || CONTENT_LANGUAGES.includes(value),
    ),
    results: field(
      "results",
      (value) => isObject(value) && Object.values(value).every(isResult),
    ),
    bookmarks: field("bookmarks", isStringList),
    attempts: field(
      "attempts",
      (value) => Array.isArray(value) && value.every(isAttempt),
    ),
    exam: field("exam", (value) => value === null || isRunningExam(value)),
  };
  return { status: "ok", progress, damaged };
}

function isObject(value: unknown): value is Data {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCount(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) >= 0;
}

function isStringList(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

function isStateCode(value: unknown): boolean {
  return (STATE_CODES as readonly unknown[]).includes(value);
}

function isResult(value: unknown): boolean {
  return (
    isObject(value) &&
    isCount(value.correct) &&
    isCount(value.wrong) &&
    isCount(value.streak)
  );
}

/** The fields that a running exam and an attempt share. */
function isExamBase(value: Data): boolean {
  return (
    isCount(value.startedAt) &&
    value.startedAt <= MAX_DATE_MS &&
    isStateCode(value.state) &&
    isStringList(value.questionIds) &&
    Array.isArray(value.answers) &&
    value.answers.length === value.questionIds.length &&
    value.answers.every(
      (answer) => answer === null || (isCount(answer) && answer <= 3),
    )
  );
}

function isRunningExam(value: unknown): boolean {
  return (
    isObject(value) &&
    isExamBase(value) &&
    isStringList(value.flagged) &&
    isCount(value.position) &&
    value.position < (value.questionIds as string[]).length
  );
}

function isAttempt(value: unknown): boolean {
  return (
    isObject(value) &&
    isExamBase(value) &&
    isCount(value.score) &&
    Number.isFinite(value.durationSec)
  );
}
