import type { Question } from "./question";

export type Mark = "correctAnswer" | "yourAnswerCorrect" | "yourAnswerWrong";

/** What to say about an answer once the solution is shown. */
export function markOf(
  index: number,
  question: Question,
  chosen: number | null | undefined,
): Mark | undefined {
  if (index === question.correctIndex) {
    return index === chosen ? "yourAnswerCorrect" : "correctAnswer";
  }
  return index === chosen ? "yourAnswerWrong" : undefined;
}
