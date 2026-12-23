import type { QuestionResult } from "../progress/progress";

/** Correct answers in a row after which a question leaves the wrong list. */
export const STREAK_TO_LEAVE = 2;

export function recordAnswer(
  result: QuestionResult = { correct: 0, wrong: 0, streak: 0 },
  correct: boolean,
): QuestionResult {
  return correct
    ? { ...result, correct: result.correct + 1, streak: result.streak + 1 }
    : { ...result, wrong: result.wrong + 1, streak: 0 };
}

export function isOnWrongList(result: QuestionResult | undefined): boolean {
  return (
    result !== undefined && result.wrong > 0 && result.streak < STREAK_TO_LEAVE
  );
}
