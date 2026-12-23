import { expect, test } from "vitest";
import { isOnWrongList, recordAnswer } from "../../src/citizenship/results";
import type { QuestionResult } from "../../src/progress/progress";

/** The result after answers such as "+-+" (correct, wrong, correct). */
function after(answers: string): QuestionResult | undefined {
  return [...answers].reduce<QuestionResult | undefined>(
    (result, answer) => recordAnswer(result, answer === "+"),
    undefined,
  );
}

test("counts answers and correct answers in a row", () => {
  expect(after("+")).toEqual({ correct: 1, wrong: 0, streak: 1 });
  expect(after("-")).toEqual({ correct: 0, wrong: 1, streak: 0 });
  expect(after("++-+")).toEqual({ correct: 3, wrong: 1, streak: 1 });
});

test("does not change the old result", () => {
  const old = Object.freeze({ correct: 1, wrong: 1, streak: 1 });
  expect(recordAnswer(old, true)).toEqual({ correct: 2, wrong: 1, streak: 2 });
  expect(recordAnswer(old, false)).toEqual({ correct: 1, wrong: 2, streak: 0 });
});

test.each([
  ["", false],
  ["+", false],
  ["-", true],
  ["-+", true],
  ["-+-+", true],
  ["-++", false],
  ["-+++", false],
  ["-++-", true],
  ["-++-+", true],
  ["-++-++", false],
  ["++-", true],
])("after the answers '%s', on the wrong list: %s", (answers, expected) => {
  expect(isOnWrongList(after(answers))).toBe(expected);
});
