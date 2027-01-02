// Used by scripts/content-facts.ts too, so the imports have the ending ".ts".

import type { DeckFile } from "./b1/card.ts";
import { compareTexts, type B1Text } from "./b1/text.ts";
import { TIP_GROUPS, type Tip } from "./b1/tip.ts";
import type { Question } from "./citizenship/question.ts";
import type { ContentFacts, DeckSummary, TextSummary, TipSummary } from "./content-facts.ts";

const FIRST_QUESTION = "gen-006";
const ANY_STATE = "be"; // validate:content checks that all states have the same number

function summaryOf({ slug, group, order, title, description }: Tip): TipSummary {
  return { slug, group, order, title, description };
}

function textSummaryOf({ slug, kind, title: { tr, en } }: B1Text): TextSummary {
  return { slug, kind, title: { tr, en } };
}

function deckSummaryOf({ id, order, title: { tr, en }, cards }: DeckFile): DeckSummary {
  return { id, order, title: { tr, en }, cards: cards.map(({ id }) => ({ id })) };
}

/** Sorts by group, then by order. */
export function compareTips(
  a: Pick<Tip, "group" | "order">,
  b: Pick<Tip, "group" | "order">,
): number {
  return TIP_GROUPS.indexOf(a.group) - TIP_GROUPS.indexOf(b.group) || a.order - b.order;
}

/** What light pages need to know about the content (D46). */
export function summarizeContent(
  questions: Question[],
  decks: DeckFile[],
  tips: Tip[],
  texts: B1Text[],
): ContentFacts {
  const firstQuestion = questions.find(({ id }) => id === FIRST_QUESTION);
  if (!firstQuestion) {
    throw new Error(`The questions have no question ${FIRST_QUESTION}`);
  }
  return {
    firstQuestion,
    generalCount: questions.filter(({ scope }) => scope === "general").length,
    stateCount: questions.filter(({ state }) => state === ANY_STATE).length,
    decks: decks.map(deckSummaryOf).sort((a, b) => a.order - b.order),
    tips: tips.map(summaryOf).sort(compareTips),
    texts: [...texts].sort(compareTexts).map(textSummaryOf),
  };
}
