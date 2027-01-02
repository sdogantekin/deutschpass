// All texts with their questions. Only the page of a text may import this module, so that
// no other page loads them (D82).

import { compareTexts, type B1Text, type Word } from "./text";
import { TEXT_DATA } from "./text-data";
import { TEXT_FILES } from "./text-files";

/** Without texts to listen to that have no recording yet. */
export const TEXTS = TEXT_FILES.filter(
  ({ kind, slug }) => kind === "read" || secondsOf(slug) > 0,
).sort(compareTexts);

export function findText(slug: string | undefined): B1Text | undefined {
  return TEXTS.find((text) => text.slug === slug);
}

/** The length of the recording of a text to listen to. */
export function secondsOf(slug: string): number {
  return TEXT_DATA.seconds[slug] ?? 0;
}

export function wordsOf({ words }: B1Text): Word[] {
  return words.flatMap((word) => ("card" in word ? (TEXT_DATA.cards[word.card] ?? []) : word));
}

/** The one after it in the list, of the same kind. */
export function nextText(text: B1Text): B1Text | undefined {
  const next = TEXTS[TEXTS.indexOf(text) + 1] as B1Text | undefined;
  return next?.kind === text.kind ? next : undefined;
}
