import type { ExamAttempt, Progress } from "../progress/progress";
import type { Question } from "./question";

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

/** The average is not rounded. Null without attempts. */
export function readiness(
  attempts: ExamAttempt[],
): { averageScore: number; exams: number } | null {
  const last = attempts.slice(-READINESS_EXAMS);
  if (last.length === 0) return null;
  const sum = last.reduce((total, attempt) => total + attempt.score, 0);
  return { averageScore: sum / last.length, exams: last.length };
}
