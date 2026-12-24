import { useSyncExternalStore } from "react";
import { createStore } from "../lib/store";

/** One round of the exercises of a tip. */
export type TipSession = {
  slug: string;
  total: number; // of exercises
  position: number; // total: the round is over
  answers: string[]; // see tip-answer.ts. One more than `position` after an answer
  isShown: boolean; // false: the user went back to the tip and can go on later
};

// In memory: survives a language switch, but not a reload (D56).
const store = createStore<TipSession | null>(null);

/** Null if there is no round for this tip. */
export function useTipSession(slug: string): TipSession | null {
  const session = useSyncExternalStore(store.subscribe, store.get, () => null);
  return session?.slug === slug ? session : null;
}

export function startTipSession(slug: string, total: number): void {
  store.set({ slug, total, position: 0, answers: [], isShown: true });
}

export function showTipExercises(): void {
  const session = store.get();
  if (session) store.set({ ...session, isShown: true });
}

/** Back to the tip. Keeps a round that is not over. */
export function leaveTipExercises(): void {
  const session = store.get();
  if (!session) return;
  const isOver = session.position === session.total;
  store.set(isOver ? null : { ...session, isShown: false });
}

/** Opening another tip ends the round. */
export function endOtherTipSession(slug: string): void {
  const session = store.get();
  if (session && session.slug !== slug) store.set(null);
}

/** False if this exercise already has an answer, for example after a double tap. */
export function answerTipExercise(answer: string): boolean {
  const session = store.get();
  if (!session || session.answers.length > session.position) return false;
  store.set({ ...session, answers: [...session.answers, answer] });
  return true;
}

/** Ignored without an answer, so that a double tap skips nothing. */
export function nextTipExercise(): void {
  const session = store.get();
  if (!session || session.answers.length === session.position) return;
  store.set({ ...session, position: session.position + 1 });
}

/** The first tip after this one that is not done, then the first one of the list. */
export function nextTip<T extends { slug: string }>(
  tips: T[],
  slug: string,
  done: Record<string, string>,
): T | undefined {
  const place = tips.findIndex((tip) => tip.slug === slug) + 1;
  return [...tips.slice(place), ...tips.slice(0, place)].find(
    (tip) => !done[tip.slug] && tip.slug !== slug,
  );
}
