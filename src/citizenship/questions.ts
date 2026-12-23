import type { Question, StateCode } from "./question";

/** The general questions plus those of the state, in catalog order. */
export function questionsFor(
  all: Question[],
  state: StateCode | null,
): Question[] {
  return all.filter(
    (question) => question.scope === "general" || question.state === state,
  );
}
