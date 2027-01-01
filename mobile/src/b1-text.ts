import type { Card } from "../../src/b1/card";
import type { Example, Text } from "../../src/b1/tip";
import { inOrder } from "../../src/b1/tip";
import { ALL_CARDS } from "../../src/b1/decks";
import { TEXT_FILES } from "./text-files";

export type TextQuestion = {
  id: string; // "termin-heizung-1"
  de: string;
  proof: string[]; // parts of the text
  explanation: Text; // words in [brackets] are German
} & (
  { kind: "choice"; answer: string; distractors: string[] } | { kind: "trueFalse"; answer: boolean }
);

export type Word = Pick<Card, "de" | "pos" | "article" | "plural" | "only" | "forms" | "tr" | "en">;

/** A short German text to read or to listen to (D82). */
export type B1Text = {
  slug: string; // also the file name
  kind: "read" | "listen";
  order: number; // in its kind
  title: Text & { de: string };
  situation: Text;
  paragraphs: Example[];
  questions: TextQuestion[];
  words: (Word | { card: string })[]; // the id of a card
};

/** Reading and listening in turn. */
export const TEXTS = [...TEXT_FILES].sort(
  (a, b) => a.order - b.order || Number(a.kind === "listen") - Number(b.kind === "listen"),
);

const TRUE_FALSE = ["Richtig", "Falsch"];

export function optionsOf(question: TextQuestion): string[] {
  return question.kind === "trueFalse"
    ? TRUE_FALSE
    : inOrder([question.answer, ...question.distractors]);
}

export function rightOption(question: TextQuestion): string {
  return question.kind === "trueFalse" ? TRUE_FALSE[question.answer ? 0 : 1] : question.answer;
}

export function wordsOf({ words }: B1Text): Word[] {
  return words.flatMap((word) =>
    "card" in word ? (ALL_CARDS.find(({ id }) => id === word.card) ?? []) : word,
  );
}

/** The texts that this phone can offer: without a German voice only those to read. */
export function textsFor(hasVoice: boolean): B1Text[] {
  return TEXTS.filter(({ kind }) => hasVoice || kind === "read");
}

/** The one after it in the list. */
export function nextText(text: B1Text, hasVoice: boolean): B1Text | undefined {
  return textsFor(hasVoice).find((other) => TEXTS.indexOf(other) > TEXTS.indexOf(text));
}
