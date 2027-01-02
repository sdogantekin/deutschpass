import { shuffle } from "../lib/shuffle";
import type { ExamAttempt, RunningExam } from "../progress/progress";
import type { Question, StateCode } from "./question";

export const GENERAL_COUNT = 30;
export const STATE_COUNT = 3;
export const PASS_SCORE = 17;
export const DURATION_MS = 3_600_000;

/** General questions first, then the state questions (D22). */
export function createExam(
  all: Question[],
  state: StateCode,
  now: number,
  random: () => number,
): RunningExam {
  const general = all.filter((question) => question.scope === "general");
  const ofState = all.filter((question) => question.state === state);
  const questionIds = [
    ...shuffle(general, random).slice(0, GENERAL_COUNT),
    ...shuffle(ofState, random).slice(0, STATE_COUNT),
  ].map((question) => question.id);

  return {
    startedAt: now,
    state,
    questionIds,
    answers: questionIds.map(() => null),
    flagged: [],
    position: 0,
  };
}

/** Always between 0 and DURATION_MS, also if the clock was set back. */
export function remainingMs(exam: RunningExam, now: number): number {
  const remaining = exam.startedAt + DURATION_MS - now;
  return Math.min(Math.max(remaining, 0), DURATION_MS);
}

/** Rounded down, so that 3600 always means the time ran out (D27). */
export function elapsedSec(exam: RunningExam, now: number): number {
  return Math.floor((DURATION_MS - remainingMs(exam, now)) / 1000);
}

const ANNOUNCED_MINUTES = [10, 5, 1];
const ANNOUNCEMENT_SECONDS = 10; // how long the text stays, so that it is never outdated

/** The minutes left that a screen reader should say now, if any. */
export function minutesToAnnounce(seconds: number | null): number | undefined {
  return ANNOUNCED_MINUTES.find(
    (value) =>
      seconds !== null &&
      seconds <= value * 60 &&
      seconds > value * 60 - ANNOUNCEMENT_SECONDS,
  );
}

/** False if a question of the exam is no longer in the catalog. */
export function isIntact(exam: RunningExam, all: Question[]): boolean {
  const ids = new Set(all.map((question) => question.id));
  return exam.questionIds.every((id) => ids.has(id));
}

/** Only for an intact exam. Unanswered questions count as wrong. */
export function finishExam(
  exam: RunningExam,
  all: Question[],
  now: number,
): ExamAttempt {
  const { startedAt, state, questionIds, answers } = exam;
  const correctIndexes = new Map(
    all.map((question) => [question.id, question.correctIndex]),
  );
  return {
    startedAt,
    state,
    questionIds,
    answers,
    score: questionIds.filter(
      (id, position) => answers[position] === correctIndexes.get(id),
    ).length,
    durationSec: elapsedSec(exam, now),
  };
}

export function isPassed(score: number): boolean {
  return score >= PASS_SCORE;
}
