// Scripts load this file directly in Node, so it must not import anything (D18).

export const PARTS_OF_SPEECH = ["noun", "verb", "adj", "adv", "phrase", "other"] as const;
export const ARTICLES = ["der", "die", "das"] as const;
export const CARD_STATUSES = ["draft", "reviewed"] as const;
export const RATINGS = ["again", "hard", "good", "easy"] as const;
/** In a practice round, where the due date does not matter (D41). */
export const PRACTICE_RATINGS = ["again", "good"] as const satisfies Rating[];
/** Saved by older versions of the app. The value is no longer used (D62). */
export const NEW_CARD_GOALS = [5, 10, 20, 30] as const;

/** Instead of a deck id, for a session with cards of all decks (D40). */
export const MIXED = "mixed";

export type Rating = (typeof RATINGS)[number];
export type NewCardGoal = (typeof NEW_CARD_GOALS)[number];

export type Card = {
  id: string; // "behoerden-001", never reused (D31)
  deckId: string;
  de: string; // without article: "Antrag", "sich anmelden"
  pos: (typeof PARTS_OF_SPEECH)[number];
  article?: (typeof ARTICLES)[number]; // every noun, and only nouns
  plural?: string; // nouns: full form without article, "Anträge"
  only?: "singular" | "plural"; // nouns: exists only in this number
  feminine?: string; // nouns for people, with "der": singular without article, "Kollegin" (D37)
  forms?: string; // verbs: Präteritum, Perfekt: "ging, ist gegangen"
  tr: string;
  en: string;
  exampleDe: string;
  exampleMarked: string; // exampleDe with the word in brackets: "[tut] mir der Nacken [weh]" (D44)
  exampleTr: string;
  exampleEn: string;
  second: { marked: string; tr: string; en: string }; // second example, German = marked without brackets (D63)
  tags?: string[];
  status: (typeof CARD_STATUSES)[number];
};

export type Deck = {
  id: string;
  title: { tr: string; en: string; de: string };
  description?: { tr: string; en: string }; // one sentence: when the words are useful (D53)
  order: number;
};

export type DeckFile = Deck & { cards: Card[] };
