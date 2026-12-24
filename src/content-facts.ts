import type { Question, StateCode } from "./citizenship/question";

export type ContentFacts = {
  firstQuestion: Question;
  generalCount: number;
  stateCount: number; // the same for every state
  cardIds: string[]; // of all decks
};

// Vite puts the value here. See scripts/content-facts.ts (D46).
declare const __CONTENT_FACTS__: ContentFacts;

export const FACTS = __CONTENT_FACTS__;

/** How many questions the user can answer: general ones, and those of the state. */
export function questionTotal(state: StateCode | null): number {
  return FACTS.generalCount + (state ? FACTS.stateCount : 0);
}
