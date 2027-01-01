import { useSyncExternalStore } from "react";
import { createStore } from "../lib/store";
import type { Progress } from "../progress/progress";
import { nextPractice } from "./practice";
import type { Question, StateCode } from "./question";

export type PracticeSession = {
  questionIds: string[]; // fixed at the start
  answers: (number | null)[]; // same order, index into Question.answers
  position: number; // question on screen. After the last one: the session is over
  state: StateCode | null; // chosen state at the start
};

// In memory: survives navigation and a language switch, but not a reload (D24).
const store = createStore<PracticeSession | null>(null);

/** Null if there is no session for the chosen state. */
export function usePracticeSession(
  state: StateCode | null,
): PracticeSession | null {
  const session = useSyncExternalStore(store.subscribe, store.get, () => null);
  return session?.state === state ? session : null;
}

export function startPracticeSession(
  questionIds: string[],
  state: StateCode | null,
): void {
  store.set({
    questionIds,
    answers: questionIds.map(() => null),
    position: 0,
    state,
  });
}

/** Starts at once, without options. A running session goes on (D46). */
export function startNextPractice(
  all: Question[],
  progress: Pick<Progress, "state" | "results" | "bookmarks">,
): void {
  const session = store.get();
  if (
    session?.state === progress.state &&
    session.position < session.questionIds.length
  ) {
    return;
  }
  startPracticeSession(nextPractice(all, progress, Math.random), progress.state);
}

/** Saves the answer to the question on screen. */
export function answerPracticeQuestion(answerIndex: number): void {
  const session = store.get();
  if (!session) return;
  const answers = [...session.answers];
  answers[session.position] = answerIndex;
  store.set({ ...session, answers });
}

export function goToPracticeQuestion(position: number): void {
  const session = store.get();
  if (session) store.set({ ...session, position });
}

/** Ends the session, also early. Its summary stays until it is closed. */
export function endPracticeSession(): void {
  const session = store.get();
  if (session) goToPracticeQuestion(session.questionIds.length);
}

export function closePracticeSession(): void {
  store.set(null);
}

/** A session of another state is over for good, even if that state comes back (D24). */
export function closeOutdatedPracticeSession(state: StateCode | null): void {
  const session = store.get();
  if (session && session.state !== state) closePracticeSession();
}

export function summaryOf(
  { questionIds, answers }: PracticeSession,
  all: Question[],
): { correct: number; wrong: number; unanswered: number } {
  const answered = answers.filter((answer) => answer !== null).length;
  const correct = all.filter(({ id, correctIndex }) => {
    const index = questionIds.indexOf(id);
    return index !== -1 && answers[index] === correctIndex;
  }).length;
  return {
    correct,
    wrong: answered - correct,
    unanswered: answers.length - answered,
  };
}
