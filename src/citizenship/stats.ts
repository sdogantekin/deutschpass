import type { ExamAttempt, Progress } from "../progress/progress";
import type { Question, StateCode } from "./question";
import { isOnWrongList } from "./results";

const READINESS_EXAMS = 3;

/** `total` and `seen` count questions, `correct` and `wrong` count answers. */
export function statsOf(
  questions: Question[],
  results: Progress["results"],
): { total: number; seen: number; correct: number; wrong: number } {
  const stats = { total: questions.length, seen: 0, correct: 0, wrong: 0 };
  for (const { id } of questions) {
    const result = results[id];
    if (!result) continue;
    stats.seen += 1;
    stats.correct += result.correct;
    stats.wrong += result.wrong;
  }
  return stats;
}

/**
 * How many general questions and questions of the chosen state have an answer.
 * Goes by the ids, so the home page does not need the catalog (D23).
 */
export function countAnswered({
  state,
  results,
}: Pick<Progress, "state" | "results">): number {
  return Object.keys(results).filter((id) => isInScope(id, state)).length;
}

/** Different questions on the wrong list or among the bookmarks, counted like above. */
export function countToReview({
  state,
  results,
  bookmarks,
}: Pick<Progress, "state" | "results" | "bookmarks">): number {
  const wrong = Object.keys(results).filter((id) => isOnWrongList(results[id]));
  return [...new Set([...wrong, ...bookmarks])].filter((id) =>
    isInScope(id, state),
  ).length;
}

function isInScope(id: string, state: StateCode | null): boolean {
  return id.startsWith("gen-") || (state !== null && id.startsWith(`${state}-`));
}

/** Rounded down, so that 100 means no wrong answer. Null without answers. */
export function accuracyPercent(correct: number, wrong: number): number | null {
  const answers = correct + wrong;
  return answers === 0 ? null : Math.floor((100 * correct) / answers);
}

/** The average is not rounded. Null without attempts. */
export function readiness(
  attempts: ExamAttempt[],
): { averageScore: number; exams: number } | null {
  const last = attempts.slice(-READINESS_EXAMS);
  if (last.length === 0) return null;
  const sum = last.reduce((total, attempt) => total + attempt.score, 0);
  return { averageScore: sum / last.length, exams: last.length };
}
