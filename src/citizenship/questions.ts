import type { Progress } from "../progress/progress";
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

/** The questions to read, and the place where the user stopped (D33). */
export function studyPlace(
  all: Question[],
  { state, study }: Pick<Progress, "state" | "study">,
): { questions: Question[]; position: number } {
  const questions = questionsFor(all, state).filter(
    ({ scope }) => scope === study.scope,
  );
  // The catalog can have fewer questions than when the place was saved.
  const position = Math.min(study.positions[study.scope], questions.length - 1);
  return { questions, position };
}
