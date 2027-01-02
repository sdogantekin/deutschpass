import type { B1Text } from "./b1/text";
import type { Text, Tip } from "./b1/tip";
import type { Question, StateCode } from "./citizenship/question";
import { CONTENT_FACTS } from "./content-facts-data";

/** What the list shows. The page of a tip loads the rest (D56). */
export type TipSummary = Pick<
  Tip,
  "slug" | "group" | "order" | "title" | "description"
>;

/** What the list shows. The page of a text loads the rest (D82). */
export type TextSummary = Pick<B1Text, "slug" | "kind"> & { title: Text };

/** A deck without its texts, enough for lists, counts, and choosing cards (D67). */
export type DeckSummary = {
  id: string;
  order: number;
  title: Text;
  cards: { id: string }[];
};

export type ContentFacts = {
  firstQuestion: Question;
  generalCount: number;
  stateCount: number; // the same for every state
  decks: DeckSummary[]; // sorted by order
  tips: TipSummary[]; // sorted by group and order
  texts: TextSummary[]; // in the order of the list
};

export const FACTS = CONTENT_FACTS;

/** Of all decks. */
export const CARD_IDS = FACTS.decks.flatMap(({ cards }) => cards);

/** How many questions the user can answer: general ones, and those of the state. */
export function questionTotal(state: StateCode | null): number {
  return FACTS.generalCount + (state ? FACTS.stateCount : 0);
}
