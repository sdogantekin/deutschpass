// Used by scripts/content-facts.ts too, so the imports have the ending ".ts".

import type { Card } from "./card.ts";
import { inOrder, type Example, type Text } from "./tip.ts";

export type TextQuestion = {
  id: string; // "termin-heizung-1"
  de: string;
  proof: string[]; // parts of the text
  explanation: Text; // words in [brackets] are German
} & (
  { kind: "choice"; answer: string; distractors: string[] } | { kind: "trueFalse"; answer: boolean }
);

export type Word = Pick<Card, "de" | "pos" | "article" | "plural" | "only" | "forms" | "tr" | "en">;

export const TEXT_KINDS = ["read", "listen"] as const;

/** A short German text to read or to listen to (D82). */
export type B1Text = {
  slug: string; // also the file name
  kind: (typeof TEXT_KINDS)[number];
  order: number; // in its kind
  title: Text & { de: string };
  situation: Text;
  paragraphs: Example[];
  questions: TextQuestion[];
  words: (Word | { card: string })[]; // the id of a card
};

/** What the pages of the texts need from the cards and the recordings. */
export type TextData = {
  cards: Record<string, Word>; // those in the texts, by id
  seconds: Record<string, number>; // length of the recordings, by slug
};

/** First those to read, then those to listen to, as in the list. */
export function compareTexts(
  a: Pick<B1Text, "kind" | "order">,
  b: Pick<B1Text, "kind" | "order">,
): number {
  return Number(a.kind === "listen") - Number(b.kind === "listen") || a.order - b.order;
}

const TRUE_FALSE = ["Richtig", "Falsch"];

export function optionsOf(question: TextQuestion): string[] {
  return question.kind === "trueFalse"
    ? TRUE_FALSE
    : inOrder([question.answer, ...question.distractors]);
}

export function rightOption(question: TextQuestion): string {
  return question.kind === "trueFalse" ? TRUE_FALSE[question.answer ? 0 : 1] : question.answer;
}
