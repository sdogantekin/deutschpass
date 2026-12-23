import { useSyncExternalStore } from "react";
import { createStore } from "../lib/store";
import type { Question } from "./question";

export type StudyPlace = {
  scope: Question["scope"];
  positions: Record<Question["scope"], number>; // index of the question on screen
};

const START: StudyPlace = {
  scope: "general",
  positions: { general: 0, state: 0 },
};

// In memory, so it survives navigation and a language switch, but not a reload.
const store = createStore(START);

export function useStudyPlace(): StudyPlace {
  return useSyncExternalStore(store.subscribe, store.get, () => START);
}

export function chooseStudyScope(scope: Question["scope"]): void {
  store.set({ ...store.get(), scope });
}

/** Goes to a question within the chosen scope. */
export function goToStudyQuestion(position: number): void {
  const { scope, positions } = store.get();
  store.set({ scope, positions: { ...positions, [scope]: position } });
}
