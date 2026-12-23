import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { DURATION_MS } from "../../src/citizenship/exam";
import {
  emptyProgress,
  parseProgress,
  type Progress,
  type RunningExam,
} from "../../src/progress/progress";
import { fullProgress } from "../fixtures/progress";
import { createCatalog } from "../fixtures/questions";

const KEY = "deutschpass.progress";
const START = 1_800_000_000_000;

const all = createCatalog();
const correctIndexOf = (id: string) =>
  all.find((question) => question.id === id)!.correctIndex;

let actions: typeof import("../../src/citizenship/actions");
let app: typeof import("../../src/progress");

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: START });
  await load(emptyProgress());
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

async function load(progress: Progress): Promise<void> {
  localStorage.setItem(KEY, JSON.stringify(progress));
  await reloadPage();
}

/** A new copy of the modules is like a new page load. */
async function reloadPage(): Promise<void> {
  vi.resetModules();
  app = await import("../../src/progress");
  actions = await import("../../src/citizenship/actions");
}

/** Also freezes it, so that an action that modifies its input throws. */
function current(): Progress {
  const { result, unmount } = renderHook(() => app.useProgress());
  unmount();
  return deepFreeze(result.current!.progress);
}

function deepFreeze<T>(value: T): T {
  if (typeof value === "object" && value !== null) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

/** What is stored. Fails if the app could not read it again. */
function saved(): Progress {
  current();
  const parsed = parseProgress(localStorage.getItem(KEY)!);
  if (parsed.status !== "ok" || parsed.damaged) throw new Error("damaged");
  return parsed.progress;
}

function expectNoWrite(action: () => void): void {
  const before = current();
  const write = vi.spyOn(Storage.prototype, "setItem");
  action();
  expect(write).not.toHaveBeenCalled();
  expect(current()).toBe(before);
  write.mockRestore();
}

function start(): RunningExam {
  current();
  expect(actions.startExam(all, "be")).toBe(true);
  return saved().exam!;
}

test("the state is saved, and choosing it again changes nothing", async () => {
  await load(fullProgress());
  current();
  actions.chooseState("by");
  // Only the position in the state questions starts again.
  expect(saved()).toEqual({
    ...fullProgress(),
    state: "by",
    study: { scope: "state", positions: { general: 136, state: 0 } },
  });
  actions.goToStudyQuestion(7);
  expectNoWrite(() => actions.chooseState("by"));
});

test("the study place is saved per scope, and changes nothing else", async () => {
  await load(fullProgress());
  current();
  actions.goToStudyQuestion(9);
  actions.chooseStudyScope("general");
  actions.goToStudyQuestion(0);
  expect(saved()).toEqual({
    ...fullProgress(),
    study: { scope: "general", positions: { general: 0, state: 9 } },
  });
  expectNoWrite(() => actions.chooseStudyScope("general"));
  expectNoWrite(() => actions.goToStudyQuestion(0));
});

test("the content language is saved, and choosing it again changes nothing", async () => {
  await load(fullProgress());
  current();
  actions.chooseContentLanguage("de");
  expect(saved()).toEqual({ ...fullProgress(), contentLanguage: "de" });
  expectNoWrite(() => actions.chooseContentLanguage("de"));
});

test("a bookmark is added and removed", async () => {
  await load(fullProgress());
  current();
  actions.toggleBookmark("gen-009");
  expect(saved()).toEqual({
    ...fullProgress(),
    bookmarks: ["gen-002", "be-001", "gen-009"],
  });
  actions.toggleBookmark("gen-002");
  expect(saved().bookmarks).toEqual(["be-001", "gen-009"]);
});

test("practice answers are counted per question", async () => {
  await load(fullProgress());
  current();
  actions.recordPracticeAnswer("gen-001", true);
  actions.recordPracticeAnswer("gen-005", false);
  expect(saved()).toEqual({
    ...fullProgress(),
    results: {
      "gen-001": { correct: 3, wrong: 1, streak: 2 },
      "gen-005": { correct: 0, wrong: 1, streak: 0 },
    },
  });
});

test("an exam starts now, in the given state", () => {
  const exam = start();
  expect(exam).toMatchObject({ startedAt: START, state: "be", position: 0 });
  expect(exam.questionIds).toHaveLength(33);
});

test("the given state counts, not the saved one", async () => {
  await load({ ...emptyProgress(), state: "by" });
  const exam = start(); // in "be"
  expect(exam.state).toBe("be");
  expect(exam.questionIds.slice(30).every((id) => id.startsWith("be-"))).toBe(
    true,
  );
});

test("each exam has other questions", () => {
  const first = start();
  actions.discardExam(START);
  expect(start().questionIds).not.toEqual(first.questionIds);
});

test("a running exam is not replaced, also when its time is over", () => {
  start();
  vi.setSystemTime(START + DURATION_MS);
  expectNoWrite(() => expect(actions.startExam(all, "by")).toBe(false));
});

test("exam answers can be given and changed until the time is over", () => {
  start();
  actions.answerExam(START, 0, 0);
  actions.answerExam(START, 32, 3);
  vi.setSystemTime(START + DURATION_MS - 1);
  current();
  actions.answerExam(START, 0, 2);
  expect(saved().exam!.answers).toEqual([2, ...Array(31).fill(null), 3]);
  expectNoWrite(() => actions.answerExam(START, 0, 2));

  vi.setSystemTime(START + DURATION_MS);
  expectNoWrite(() => actions.answerExam(START, 0, 1));
  expect(saved().results).toEqual({});
});

test("questions are flagged and unflagged", () => {
  const [first, second] = start().questionIds;
  actions.toggleExamFlag(START, first);
  actions.toggleExamFlag(START, second);
  expect(saved().exam!.flagged).toEqual([first, second]);
  actions.toggleExamFlag(START, first);
  expect(saved().exam!.flagged).toEqual([second]);
});

test("the position is saved", () => {
  start();
  actions.goToExamQuestion(START, 32);
  expect(saved().exam!.position).toBe(32);
  expectNoWrite(() => actions.goToExamQuestion(START, 32));
});

test.each([-1, 33])("position %d does not exist and is ignored", (position) => {
  start();
  expectNoWrite(() => actions.goToExamQuestion(START, position));
  expectNoWrite(() => actions.answerExam(START, position, 0));
});

test("without an exam, exam actions change nothing", () => {
  expectNoWrite(() => {
    actions.answerExam(START, 0, 0);
    actions.toggleExamFlag(START, "gen-001");
    actions.goToExamQuestion(START, 1);
    expect(actions.submitExam(all, START)).toBeNull();
    expect(actions.discardExam(START)).toBeNull();
  });
});

test("submitting saves the attempt and the answers in one write", async () => {
  await load({ ...fullProgress(), exam: null });
  const [right, wrong] = start().questionIds;
  const old = { correct: 1, wrong: 1, streak: 1 };
  const results = { ...fullProgress().results, [right]: old, [wrong]: old };
  await load({ ...saved(), results });
  current();
  actions.answerExam(START, 0, correctIndexOf(right));
  actions.answerExam(START, 1, (correctIndexOf(wrong) + 1) % 4);
  const { questionIds, answers } = saved().exam!;
  vi.setSystemTime(START + 90_500);
  const write = vi.spyOn(Storage.prototype, "setItem");

  const attempt = actions.submitExam(all, START);

  expect(write).toHaveBeenCalledOnce();
  expect(attempt).toEqual({
    startedAt: START,
    state: "be",
    questionIds,
    answers,
    score: 1,
    durationSec: 90,
  });
  // The 31 unanswered questions are not in the results.
  expect(saved()).toEqual({
    ...fullProgress(),
    results: {
      ...results,
      [right]: { correct: 2, wrong: 1, streak: 2 },
      [wrong]: { correct: 1, wrong: 2, streak: 0 },
    },
    attempts: [...fullProgress().attempts, attempt],
    exam: null,
  });
});

test("an exam is counted once, also with a second submit or a reload", async () => {
  start();
  actions.answerExam(START, 0, 0);
  expect(actions.submitExam(all, START)).not.toBeNull();
  expectNoWrite(() => expect(actions.submitExam(all, START)).toBeNull());
  await reloadPage();
  expectNoWrite(() => expect(actions.submitExam(all, START)).toBeNull());
  expect(saved().attempts).toHaveLength(1);
});

test("an exam that another tab ended is not counted", () => {
  start();
  const ended = { ...saved(), exam: null };
  localStorage.setItem(KEY, JSON.stringify(ended)); // before its event arrives
  expect(actions.submitExam(all, START)).toBeNull();
  expect(saved()).toEqual(ended);
});

test("a late submit of an old exam does not end the new one", () => {
  start();
  actions.submitExam(all, START);
  vi.setSystemTime(START + 5000);
  start();
  expectNoWrite(() => expect(actions.submitExam(all, START)).toBeNull());
  expect(saved().exam!.startedAt).toBe(START + 5000);
});

test("late changes of an old exam do not reach the new one", () => {
  const { questionIds } = start();
  actions.submitExam(all, START);
  vi.setSystemTime(START + 5000);
  start();
  expectNoWrite(() => {
    actions.answerExam(START, 0, 1);
    actions.toggleExamFlag(START, questionIds[0]);
    actions.goToExamQuestion(START, 5);
  });
});

test("an exam submitted long after its end, on a later visit, took 60 minutes", async () => {
  start();
  await reloadPage();
  vi.setSystemTime(START + 50 * DURATION_MS);
  expect(actions.submitExam(all, START)?.durationSec).toBe(3600);
});

test("an exam with a missing question is removed without an attempt", () => {
  const { questionIds } = start();
  actions.answerExam(START, 0, 0);
  const changed = all.filter(({ id }) => id !== questionIds[5]);
  expect(actions.submitExam(changed, START)).toBeNull();
  expect(saved()).toEqual(emptyProgress());
});

test("discarding returns the exam and saves no attempt or answers", () => {
  start();
  actions.answerExam(START, 0, 0);
  const { exam } = saved();
  expect(actions.discardExam(START)).toEqual(exam);
  expect(saved()).toEqual(emptyProgress());
  expectNoWrite(() => expect(actions.discardExam(START)).toBeNull());
});

test("a late discard of an old exam does not remove the new one", () => {
  start();
  actions.submitExam(all, START);
  vi.setSystemTime(START + 5000);
  start();
  expectNoWrite(() => expect(actions.discardExam(START)).toBeNull());
  expect(saved().exam!.startedAt).toBe(START + 5000);
});

test("exams work when nothing can be saved", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("full");
  });
  expect(actions.startExam(all, "be")).toBe(true);
  actions.answerExam(START, 0, 0);
  expect(actions.submitExam(all, START)?.answers[0]).toBe(0);
  expect(actions.submitExam(all, START)).toBeNull();
  expect(current().attempts).toHaveLength(1);
});
