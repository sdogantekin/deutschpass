import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import {
  createExam,
  DURATION_MS,
  finishExam,
  isIntact,
  isPassed,
  remainingMs,
} from "../../src/citizenship/exam";
import { STATE_CODES, type Question } from "../../src/citizenship/question";
import type { RunningExam } from "../../src/progress/progress";
import { createCatalog } from "../fixtures/questions";
import { seededRandom } from "../fixtures/random";

const START = 1_800_000_000_000;
const MINUTE = 60_000;

const all = createCatalog();
const newExam = (seed = 1) => createExam(all, "be", START, seededRandom(seed));

/** The first `correct` questions right, the next `wrong` ones wrong, the rest unanswered. */
function answered(exam: RunningExam, correct: number, wrong = 0): RunningExam {
  const answers = exam.questionIds.map((id, position) => {
    const { correctIndex } = all.find((question) => question.id === id)!;
    if (position < correct) return correctIndex;
    return position < correct + wrong ? (correctIndex + 1) % 4 : null;
  });
  return { ...exam, answers };
}

describe("exams from the real catalog", () => {
  const official: Question[] = JSON.parse(
    readFileSync("content/citizenship/questions.json", "utf8"),
  );
  const byId = new Map(official.map((question) => [question.id, question]));

  test.each(STATE_CODES)(
    "%s: always 30 general and 3 state questions, no duplicates",
    (state) => {
      const used = new Set<string>();
      for (let seed = 0; seed < 300; seed++) {
        const exam = createExam(official, state, START, seededRandom(seed));
        const questions = exam.questionIds.map((id) => byId.get(id)!);

        expect(new Set(exam.questionIds).size).toBe(33);
        expect(questions.map((question) => question.state)).toEqual([
          ...Array(30).fill(undefined),
          ...Array(3).fill(state),
        ]);
        exam.questionIds.forEach((id) => used.add(id));
      }
      expect(used.size).toBe(310); // every question can come up
    },
  );
});

test("a new exam is empty and starts now", () => {
  expect(newExam()).toEqual({
    startedAt: START,
    state: "be",
    questionIds: expect.any(Array),
    answers: Array(33).fill(null),
    flagged: [],
    position: 0,
  });
  expect(newExam(2).questionIds).not.toEqual(newExam(1).questionIds);
});

test.each([
  ["at the start", 0, DURATION_MS],
  ["after 1 ms", 1, DURATION_MS - 1],
  ["after 59 minutes", 59 * MINUTE, MINUTE],
  ["1 ms before the end", DURATION_MS - 1, 1],
  ["at the end", DURATION_MS, 0],
  ["a day later", 24 * 60 * MINUTE, 0],
  ["with the clock set back", -5 * MINUTE, DURATION_MS],
])("remaining time %s", (_, elapsed, expected) => {
  expect(remainingMs(newExam(), START + elapsed)).toBe(expected);
});

test.each([
  ["at once", 0, 0],
  ["after 999 ms", 999, 0],
  ["after 1 second", 1000, 1],
  ["1 ms before the end", DURATION_MS - 1, 3599],
  ["at the end", DURATION_MS, 3600],
  ["a day later", 24 * 60 * MINUTE, 3600],
  ["with the clock set back", -5 * MINUTE, 0],
])("duration when submitted %s", (_, elapsed, expected) => {
  const attempt = finishExam(newExam(), all, START + elapsed);
  expect(attempt.durationSec).toBe(expected);
});

test.each([
  ["nothing answered", 0, 0],
  ["all wrong", 0, 33],
  ["some wrong and some unanswered", 16, 10],
  ["some correct, the rest unanswered", 17, 0],
  ["all correct", 33, 0],
])("score with %s", (_, correct, wrong) => {
  const exam = answered(newExam(), correct, wrong);
  expect(finishExam(exam, all, START).score).toBe(correct);
});

test("the attempt keeps the questions and answers", () => {
  const exam = { ...answered(newExam(), 5, 5), flagged: ["gen-001"] };
  expect(finishExam(exam, all, START + MINUTE)).toEqual({
    startedAt: START,
    state: "be",
    questionIds: exam.questionIds,
    answers: exam.answers,
    score: 5,
    durationSec: 60,
  });
});

test("17 is the lowest passing score", () => {
  expect([0, 16, 17, 33].map(isPassed)).toEqual([false, false, true, true]);
});

test("an exam is intact while all its questions exist", () => {
  const exam = newExam();
  const without = (id: string) => all.filter((question) => question.id !== id);
  const unused = all.find(({ id }) => !exam.questionIds.includes(id))!;
  expect(isIntact(exam, all)).toBe(true);
  expect(isIntact(exam, without(unused.id))).toBe(true);
  expect(isIntact(exam, without(exam.questionIds[32]))).toBe(false);
});
