// Checks the answers to the exercises of a tip. An answer is a text: the chosen
// option, the index of the chosen word ("mistake"), or the placed parts ("build").

import { inOrder, partsOf, type Exercise, type Tip } from "./tip";

type Kind<K extends Exercise["kind"]> = Extract<Exercise, { kind: K }>;

const SEPARATOR = " | ";

export function isRight(exercise: Exercise, answer: string): boolean {
  switch (exercise.kind) {
    case "gap":
    case "reply":
      return answer === exercise.answer;
    case "mistake":
      return Number(answer) === wrongIndex(exercise);
    case "build":
      return matchingOrder(exercise, answer) !== undefined;
  }
}

/** The options of a "gap" or "reply" in the order of the screen. */
export function optionsOf(exercise: Kind<"gap" | "reply">): string[] {
  return inOrder([exercise.answer, ...exercise.distractors]);
}

/** The words of a "mistake" as they are on screen, each with its punctuation. */
export function wordsOf({ wrong }: Kind<"mistake">): string[] {
  return wrong.replace(/[[\]]/g, "").split(" ");
}

export function wrongIndex({ wrong }: Kind<"mistake">): number {
  return wrong.split(" ").findIndex((word) => word.includes("["));
}

export function buildAnswer(parts: string[]): string {
  return parts.join(SEPARATOR);
}

export function placedParts(answer: string): string[] {
  return answer.split(SEPARATOR);
}

/** "." or "?", the same in every order (D55). */
export function endMarkOf({ right }: Kind<"build">): string {
  return right[0].slice(-1);
}

/**
 * Placed parts as the user sees them (D54): the first with a capital letter, and a
 * comma between two neighbours that have one between them in a right order.
 */
export function shownParts({ right }: Kind<"build">, placed: string[]): string[] {
  const pairs = right.flatMap((order) => {
    const parts = partsOf(order);
    return order
      .split(SEPARATOR)
      .flatMap((part, index) =>
        part.endsWith(",") ? [buildAnswer([parts[index], parts[index + 1]])] : [],
      );
  });
  return placed.map((part, index) => {
    const text = index === 0 ? capitalized(part) : part;
    const isPair = pairs.includes(buildAnswer([part, placed[index + 1]]));
    return isPair ? `${text},` : text;
  });
}

/** The sentence to show first after the answer, and all others that are right. */
export function rightSentences(
  exercise: Kind<"build">,
  answer: string,
): { first: string; others: string[] } {
  const first = matchingOrder(exercise, answer) ?? exercise.right[0];
  return {
    first: sentenceOf(first),
    others: exercise.right.filter((order) => order !== first).map(sentenceOf),
  };
}

function matchingOrder({ right }: Kind<"build">, answer: string) {
  return right.find((order) => buildAnswer(partsOf(order)) === answer);
}

/** With commas, the end mark, and a capital letter at the start. */
function sentenceOf(order: string): string {
  return capitalized(order.split(SEPARATOR).join(" "));
}

function capitalized(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** What the result says. After "few", the rules help more than the next tip. */
export function praiseFor(tip: Pick<Tip, "exercises">, answers: string[]) {
  const total = tip.exercises.length;
  const number = tip.exercises.filter((exercise, index) =>
    isRight(exercise, answers[index]),
  ).length;
  return number === total ? "all" : number > total / 2 ? "most" : "few";
}
