import { useSyncExternalStore } from "react";
import { createStore } from "../lib/store";

/** One round of the questions of a text. Nothing of it is saved (D82). */
export type TextSession = {
  slug: string;
  position: number; // number of questions: the round is over
  answers: string[]; // one more than `position` after an answer
};

// In memory: survives a language switch, but not a reload, as for a tip (D56).
const store = createStore<TextSession | null>(null);

/** Null if there is no round for this text. */
export function useTextSession(slug: string): TextSession | null {
  const session = useSyncExternalStore(store.subscribe, store.get, () => null);
  return session?.slug === slug ? session : null;
}

export function startTextSession(slug: string): void {
  store.set({ slug, position: 0, answers: [] });
}

/** The text comes first again. */
export function endTextSession(): void {
  store.set(null);
}

/** Only the first answer to a question counts, for example after a double tap. */
export function answerTextQuestion(answer: string): void {
  const session = store.get();
  if (!session || session.answers.length > session.position) return;
  store.set({ ...session, answers: [...session.answers, answer] });
}

/** Ignored without an answer, so that a double tap skips nothing. */
export function nextTextQuestion(): void {
  const session = store.get();
  if (!session || session.answers.length === session.position) return;
  store.set({ ...session, position: session.position + 1 });
}
