// Scripts load this file directly in Node, so it must not import anything (D18).

/** In the order of the list. */
export const TIP_GROUPS = ["sentences", "verbs", "cases", "topics", "writing-speaking"] as const;
export const TIP_STATUSES = ["draft", "reviewed"] as const;

export type TipGroup = (typeof TIP_GROUPS)[number];

/** Words in [brackets] are German (D54). */
export type Text = { tr: string; en: string };
/** The [brackets] in `de` mark the part that matters. Phrases have none, because they are copied. */
export type Example = { de: string; tr: string; en: string };
/** A string is German. */
export type Cell = string | Text;
/** The first column names the row. Only its title may be empty. */
export type Table = { columns: Cell[]; rows: Cell[][] };

export type Tip = {
  slug: string; // "satzbau", also the file name, never changed or reused
  group: TipGroup;
  order: number; // the number of the topic sheet, unique over all tips
  status: (typeof TIP_STATUSES)[number];
  title: Text;
  description: Text; // one sentence, for the list and the meta description
  trick: Text;
  rules: { title: Text; text: Text; table?: Table; examples: Example[] }[]; // 2 to 4
  mistake: { wrong: string; right: string; why: Text }; // both sentences with brackets
  phrases?: { title: Text; items: Example[] }[];
  decks?: string[]; // deck ids
  exercises: Exercise[]; // 5
};

type ExerciseBase = {
  id: string; // "satzbau-1"
  meaning: Text; // for "build" it is the task, for the others it is shown after the answer
  explanation: Text;
};

export type Exercise = ExerciseBase &
  (
    | { kind: "gap"; de: string; hint?: string; answer: string; distractors: string[] } // one "___"
    | { kind: "build"; right: string[] } // all right orders, "ich | lerne | heute | Deutsch."
    | { kind: "mistake"; wrong: string; right: string } // the wrong word in brackets, and the right one
    | { kind: "reply"; de: string; answer: string; distractors: string[] }
  );

/** The parts of one right order of a "build" exercise, without commas and end marks. */
export function partsOf(order: string): string[] {
  return order.split(" | ").map((part) => part.replace(/[,.!?]+$/, ""));
}

/** The parts of a "build" exercise in the order in which they are offered. */
export function tilesOf(right: string[]): string[] {
  return inOrder(partsOf(right[0]));
}

/** Alphabetical without looking at capital letters, and the same on every device (D54). */
export function inOrder(texts: string[]): string[] {
  const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
  return [...texts].sort((a, b) => compare(a.toLowerCase(), b.toLowerCase()) || compare(a, b));
}
