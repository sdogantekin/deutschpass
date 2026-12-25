import type { Card, DeckFile } from "../../src/b1/card";

// Invented cards, not real deck content.

function createCard(deckId: string, number: number): Card {
  const id = `${deckId}-${String(number).padStart(3, "0")}`;
  return {
    id,
    deckId,
    de: `Wort ${id}`,
    pos: "noun",
    article: "das",
    plural: `Wörter ${id}`,
    tr: "uydurma kelime",
    en: "invented word",
    exampleDe: "Das ist ein erfundenes Wort.",
    exampleMarked: "Das ist ein erfundenes [Wort].",
    exampleTr: "Bu uydurma bir kelime.",
    exampleEn: "This is an invented word.",
    second: { marked: "Die [Wörter] sind neu.", tr: "Kelimeler yeni.", en: "The words are new." },
    status: "draft",
  };
}

/** A valid deck in which every card is a noun with a plural. */
export function createDeck(id: string, order: number, cardCount = 30): DeckFile {
  return {
    id,
    title: { tr: "Uydurma deste", en: "Invented deck", de: "Erfundener Stapel" },
    description: { tr: "Uydurma kelimeler.", en: "Invented words." },
    order,
    cards: Array.from({ length: cardCount }, (_, index) => createCard(id, index + 1)),
  };
}
