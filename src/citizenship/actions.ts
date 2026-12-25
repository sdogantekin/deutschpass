// The only file in this module that changes the progress (D23). It sends no
// events: the components that call these functions do.

import { celebrate } from "../lib/celebration";
import { updateProgress } from "../progress";
import type {
  ContentLanguage,
  ExamAttempt,
  Progress,
  RunningExam,
  StudyPlace,
} from "../progress";
import {
  createExam,
  finishExam,
  isIntact,
  isPassed,
  remainingMs,
} from "./exam";
import type { Question, StateCode } from "./question";
import { recordAnswer } from "./results";

/** Another state has other questions, so its study position starts at 0 (D33). */
export function chooseState(state: StateCode): void {
  updateProgress((progress) => {
    if (progress.state === state) return progress;
    const { study } = progress;
    return {
      ...progress,
      state,
      study: { ...study, positions: { ...study.positions, state: 0 } },
    };
  });
}

export function chooseContentLanguage(mode: ContentLanguage): void {
  updateProgress((progress) =>
    progress.contentLanguage === mode
      ? progress
      : { ...progress, contentLanguage: mode },
  );
}

export function chooseStudyScope(scope: StudyPlace["scope"]): void {
  updateProgress((progress) =>
    progress.study.scope === scope
      ? progress
      : { ...progress, study: { ...progress.study, scope } },
  );
}

/** Goes to a question within the chosen scope. */
export function goToStudyQuestion(position: number): void {
  updateProgress((progress) => {
    const { scope, positions } = progress.study;
    if (positions[scope] === position) return progress;
    return {
      ...progress,
      study: { scope, positions: { ...positions, [scope]: position } },
    };
  });
}

export function toggleBookmark(questionId: string): void {
  updateProgress((progress) => ({
    ...progress,
    bookmarks: toggle(progress.bookmarks, questionId),
  }));
}

export function recordPracticeAnswer(
  questionId: string,
  correct: boolean,
): void {
  updateProgress((progress) => ({
    ...progress,
    results: {
      ...progress.results,
      [questionId]: recordAnswer(progress.results[questionId], correct),
    },
  }));
}

/** Returns false, and changes nothing, if an exam is already running. */
export function startExam(all: Question[], state: StateCode): boolean {
  let started = false;
  updateProgress((progress) => {
    if (progress.exam) return progress;
    started = true;
    return {
      ...progress,
      exam: createExam(all, state, Date.now(), Math.random),
    };
  });
  return started;
}

/** Ignored once the time is over. */
export function answerExam(
  startedAt: number,
  position: number,
  answerIndex: number,
): void {
  updateExam(startedAt, (exam) => {
    if (
      !hasPosition(exam, position) ||
      exam.answers[position] === answerIndex ||
      remainingMs(exam, Date.now()) === 0
    ) {
      return exam;
    }
    const answers = [...exam.answers];
    answers[position] = answerIndex;
    return { ...exam, answers };
  });
}

export function toggleExamFlag(startedAt: number, questionId: string): void {
  updateExam(startedAt, (exam) => ({
    ...exam,
    flagged: toggle(exam.flagged, questionId),
  }));
}

export function goToExamQuestion(startedAt: number, position: number): void {
  updateExam(startedAt, (exam) =>
    !hasPosition(exam, position) || exam.position === position
      ? exam
      : { ...exam, position },
  );
}

/**
 * Ends the exam and saves the attempt. Returns null if this exam is no longer
 * running, or if it had to be removed because a question no longer exists.
 */
export function submitExam(
  all: Question[],
  startedAt: number,
): ExamAttempt | null {
  let attempt: ExamAttempt | null = null;
  updateProgress((progress) => {
    const { exam } = progress;
    if (exam?.startedAt !== startedAt) return progress;
    if (!isIntact(exam, all)) return { ...progress, exam: null };

    attempt = finishExam(exam, all, Date.now());
    if (isPassed(attempt.score)) celebrate(`exam ${startedAt}`);
    return {
      ...progress,
      results: withExamAnswers(progress.results, exam, all),
      attempts: [...progress.attempts, attempt],
      exam: null,
    };
  });
  return attempt;
}

/** Returns the removed exam, or null if this exam is no longer running (D27). */
export function discardExam(startedAt: number): RunningExam | null {
  let removed: RunningExam | null = null;
  updateProgress((progress) => {
    if (progress.exam?.startedAt !== startedAt) return progress;
    removed = progress.exam;
    return { ...progress, exam: null };
  });
  return removed;
}

/** Does nothing if this exam is no longer running. */
function updateExam(
  startedAt: number,
  change: (exam: RunningExam) => RunningExam,
): void {
  updateProgress((progress) => {
    if (progress.exam?.startedAt !== startedAt) return progress;
    const exam = change(progress.exam);
    return exam === progress.exam ? progress : { ...progress, exam };
  });
}

// An invalid position would make the stored exam unreadable.
function hasPosition(exam: RunningExam, position: number): boolean {
  return exam.questionIds[position] !== undefined;
}

/** Unanswered questions do not change the results (D22). */
function withExamAnswers(
  results: Progress["results"],
  exam: RunningExam,
  all: Question[],
): Progress["results"] {
  const next = { ...results };
  for (const { id, correctIndex } of all) {
    const answer = exam.answers[exam.questionIds.indexOf(id)] ?? null;
    if (answer !== null) {
      next[id] = recordAnswer(next[id], answer === correctIndex);
    }
  }
  return next;
}

function toggle(list: string[], item: string): string[] {
  return list.includes(item)
    ? list.filter((other) => other !== item)
    : [...list, item];
}
