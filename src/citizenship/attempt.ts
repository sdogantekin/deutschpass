import type { AnalyticsEvents } from "../analytics/events";
import type { ExamAttempt, RunningExam } from "../progress/progress";
import { DURATION_MS, elapsedSec, isPassed } from "./exam";
import type { Question } from "./question";

export type Mistake = {
  question: Question;
  position: number; // in the exam, from 0
  chosen: number | null;
};

const countAnswered = ({ answers }: Pick<RunningExam, "answers">) =>
  answers.filter((answer) => answer !== null).length;

export function countUnanswered(exam: Pick<RunningExam, "answers">): number {
  return exam.answers.length - countAnswered(exam);
}

export function isTimeOver(attempt: ExamAttempt): boolean {
  return attempt.durationSec >= DURATION_MS / 1000;
}

/** Wrong and unanswered questions. Skips questions that no longer exist (D22). */
export function mistakesOf(
  { questionIds, answers }: ExamAttempt,
  all: Question[],
): { wrong: Mistake[]; unanswered: Mistake[] } {
  const byId = new Map(all.map((question) => [question.id, question]));
  const mistakes = questionIds.flatMap((id, position) => {
    const question = byId.get(id);
    const chosen = answers[position];
    return question && chosen !== question.correctIndex
      ? [{ question, position, chosen }]
      : [];
  });
  return {
    wrong: mistakes.filter(({ chosen }) => chosen !== null),
    unanswered: mistakes.filter(({ chosen }) => chosen === null),
  };
}

export function completedEvent(
  attempt: ExamAttempt,
): AnalyticsEvents["exam_completed"] {
  return {
    score: attempt.score,
    passed: isPassed(attempt.score),
    duration_sec: attempt.durationSec,
    unanswered: countUnanswered(attempt),
  };
}

export function abandonedEvent(
  exam: RunningExam,
  now: number,
): AnalyticsEvents["exam_abandoned"] {
  return {
    answered_count: countAnswered(exam),
    elapsed_sec: elapsedSec(exam, now),
  };
}
