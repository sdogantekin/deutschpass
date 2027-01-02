import {
  ARTICLES,
  CARD_STATUSES,
  MIXED,
  PARTS_OF_SPEECH,
  type Card,
  type DeckFile,
} from "../src/b1/card.ts";
import { isWholeWords, readMarks, withoutBrackets } from "./marks.ts";

const MIN_CARDS = 30;
const MAX_CARDS = 50;
const MAX_DESCRIPTION = 90; // at most two lines on a phone (D53)
const DECK_ID = /^[a-z]+(-[a-z]+)*$/;

const DECK_FIELDS: string[] = [
  "id",
  "title",
  "description",
  "order",
  "cards",
] satisfies (keyof DeckFile)[];

const CARD_FIELDS: string[] = [
  "id",
  "deckId",
  "de",
  "pos",
  "article",
  "plural",
  "only",
  "feminine",
  "forms",
  "tr",
  "en",
  "exampleDe",
  "exampleMarked",
  "exampleTr",
  "exampleEn",
  "second",
  "tags",
  "status",
] satisfies (keyof Card)[];

const REQUIRED_TEXTS = [
  "de",
  "tr",
  "en",
  "exampleDe",
  "exampleMarked",
  "exampleTr",
  "exampleEn",
] satisfies (keyof Card)[];

const SECOND_FIELDS: string[] = ["marked", "tr", "en"] satisfies (keyof Card["second"])[];

export type Fields = Record<string, unknown>;

/** Reading a field of the result never throws, whatever the value is. */
export function fieldsOf(value: unknown): Fields {
  return typeof value === "object" && value !== null ? (value as Fields) : {};
}

export function isText(value: unknown): value is string {
  return typeof value === "string" && value !== "" && value === value.trim();
}

export function isOneOf(value: unknown, known: readonly unknown[]): boolean {
  return known.includes(value);
}

/** Returns all problems of all decks. An empty list means that they are valid. */
export function validateDecks(files: { name: string; data: unknown }[]): string[] {
  const problems: string[] = [];
  const deckIds = new Map<unknown, string>();
  const orders = new Map<unknown, string>();
  const cardIds = new Map<unknown, string>();
  const words = new Map<unknown, string>();
  const allCards: { place: string; card: Fields }[] = [];

  /** Remembers where a value was first used, and reports every later use. */
  function checkUnique(seen: Map<unknown, string>, value: unknown, place: string, problem: string) {
    const first = seen.get(value);
    if (first === undefined) seen.set(value, place);
    else problems.push(`${place}: ${problem} ${first}`);
  }

  for (const { name, data } of files) {
    if (typeof data !== "object" || data === null || Array.isArray(data)) {
      problems.push(`${name}: is not a deck object`);
      continue;
    }
    const deck = fieldsOf(data);
    problems.push(...deckProblems(name, deck).map((problem) => `${name}: ${problem}`));
    if (isText(deck.id)) checkUnique(deckIds, deck.id, name, "id is already used in");
    if (isOrder(deck.order)) checkUnique(orders, deck.order, name, "order is already used in");

    if (!Array.isArray(deck.cards)) continue;
    const deckId = [name.replace(/\.json$/, ""), deck.id].find(isDeckId);
    deck.cards.map(fieldsOf).forEach((card, index) => {
      const place = `${name}: ${isText(card.id) ? card.id : `card at index ${index}`}`;
      allCards.push({ place, card });
      problems.push(...cardProblems(card, deckId).map((problem) => `${place}: ${problem}`));
      if (isText(card.id)) checkUnique(cardIds, card.id, place, "id is already used in");
      if (isText(card.de)) {
        const word = JSON.stringify([card.de, card.pos, card.article, card.plural]);
        checkUnique(words, word, place, "is the same word as");
      }
    });
  }

  // One card covers both forms (D37), so the feminine form must not have a card of its own.
  for (const { place, card } of allCards) {
    const other = allCards.find((entry) => entry.card !== card && entry.card.feminine === card.de);
    if (other && isText(card.de)) problems.push(`${place}: is the feminine form of ${other.place}`);
  }
  return problems;
}

function isDeckId(value: unknown): value is string {
  return typeof value === "string" && DECK_ID.test(value);
}

function isOrder(value: unknown): boolean {
  return Number.isInteger(value) && (value as number) > 0;
}

function deckProblems(name: string, deck: Fields): string[] {
  const { id, title, description, order, cards } = deck;
  const problems: string[] = [];

  const expectedId = name.replace(/\.json$/, "");
  if (!isDeckId(expectedId)) {
    problems.push("file name may only have a to z and single hyphens before .json");
    if (!isDeckId(id)) problems.push("id may only have a to z and single hyphens");
  } else if (id !== expectedId) {
    problems.push(`id must be "${expectedId}", like the file name`);
  }
  if (id === MIXED) problems.push(`id must not be "${MIXED}", the name of the mixed session`);
  if (!isOrder(order)) problems.push("order must be a positive whole number");

  problems.push(...unknownFieldProblems(deck, DECK_FIELDS));
  const texts: [string, unknown, string[]][] = [["title", title, ["tr", "en", "de"]]];
  if (description !== undefined) texts.push(["description", description, ["tr", "en"]]);
  for (const [label, value, languages] of texts) {
    const part = fieldsOf(value);
    for (const language of languages) {
      problems.push(...textProblems(`${label} (${language})`, part[language]));
    }
    problems.push(...unknownFieldProblems(part, languages, `${label} `));
  }
  for (const language of ["tr", "en"]) {
    const text = fieldsOf(description)[language];
    if (isText(text) && text.length > MAX_DESCRIPTION) {
      problems.push(
        `description (${language}) has ${text.length} characters, at most ${MAX_DESCRIPTION} are allowed`,
      );
    }
  }

  if (!Array.isArray(cards)) {
    problems.push("cards must be a list");
  } else if (cards.length < MIN_CARDS || cards.length > MAX_CARDS) {
    problems.push(`expected ${MIN_CARDS} to ${MAX_CARDS} cards, found ${cards.length}`);
  }
  return problems;
}

/** `deckId` is undefined when neither the file name nor the id of the deck is usable. */
function cardProblems(card: Fields, deckId: string | undefined): string[] {
  const { id, deckId: ownDeckId, tags, status } = card;
  const problems: string[] = [];
  if (deckId !== undefined) {
    if (typeof id !== "string" || !new RegExp(`^${deckId}-[0-9]{3}$`).test(id)) {
      problems.push(`id must be "${deckId}-" and three digits`);
    }
    if (ownDeckId !== deckId) problems.push(`deckId must be "${deckId}"`);
  }
  for (const field of REQUIRED_TEXTS) problems.push(...textProblems(field, card[field]));
  problems.push(...wordProblems(card));
  problems.push(...firstExampleProblems(card));
  problems.push(...secondExampleProblems(card));
  if (tags !== undefined && !(Array.isArray(tags) && tags.every(isText))) {
    problems.push("tags must be a list of texts that are not empty and have no spaces around them");
  }
  if (!isOneOf(status, CARD_STATUSES)) {
    problems.push(`status must be one of: ${CARD_STATUSES.join(", ")}`);
  }
  problems.push(...unknownFieldProblems(card, CARD_FIELDS));
  return problems;
}

/** Checks the fields that depend on the part of speech. */
export function wordProblems({ de, pos, article, plural, only, feminine, forms }: Fields): string[] {
  const problems: string[] = [];
  if (plural !== undefined) problems.push(...textProblems("plural", plural));
  if (feminine !== undefined) problems.push(...textProblems("feminine", feminine));
  if (forms !== undefined) problems.push(...textProblems("forms", forms));
  if (only !== undefined && !isOneOf(only, ["singular", "plural"])) {
    problems.push('only must be "singular" or "plural"');
  }
  if (article !== undefined && !isOneOf(article, ARTICLES)) {
    problems.push(`article must be one of: ${ARTICLES.join(", ")}`);
  }

  // Without a known part of speech, nobody can say which fields belong to the card.
  if (!isOneOf(pos, PARTS_OF_SPEECH)) {
    return [...problems, `pos must be one of: ${PARTS_OF_SPEECH.join(", ")}`];
  }

  if (forms !== undefined && pos !== "verb") problems.push("only verbs can have forms");
  else if (isText(forms) && !/^[^\s,][^,]*, [^\s,][^,]*$/.test(forms)) {
    problems.push('forms must be "Präteritum, Perfekt" with one comma'); // two lines on the card (D63)
  }
  if (pos !== "noun") {
    for (const [field, value] of Object.entries({ article, plural, only, feminine })) {
      if (value !== undefined) problems.push(`only nouns can have the field "${field}"`);
    }
    return problems;
  }

  if (article === undefined) problems.push("a noun needs an article");
  if ((plural === undefined) === (only === undefined)) {
    problems.push('a noun needs either "plural" or "only"');
  }
  if (only === "plural" && isOneOf(article, ["der", "das"])) {
    problems.push('the article must be "die" when only is "plural"');
  }
  if (feminine !== undefined && isOneOf(article, ["die", "das"])) {
    problems.push('only nouns with the article "der" can have the field "feminine"');
  }
  for (const [field, value] of Object.entries({ de, plural, feminine })) {
    if (typeof value === "string" && /^(der|die|das)\s/i.test(value)) {
      problems.push(`${field} must not start with the article`);
    }
  }
  return problems;
}

function firstExampleProblems(card: Fields): string[] {
  const { exampleDe, exampleMarked } = card;
  if (!isText(exampleDe) || !isText(exampleMarked)) return [];
  if (withoutBrackets(exampleMarked) !== exampleDe) {
    return ["exampleMarked without the brackets must be exactly exampleDe"];
  }
  return markProblems("exampleMarked", exampleMarked, card);
}

/** Checks the second example (D63). */
function secondExampleProblems(card: Fields): string[] {
  const second = fieldsOf(card.second);
  const problems = SECOND_FIELDS.flatMap((field) => textProblems(`second ${field}`, second[field]));
  problems.push(...unknownFieldProblems(second, SECOND_FIELDS, "second "));
  if (!isText(second.marked)) return problems;
  if (withoutBrackets(second.marked) === card.exampleDe) {
    problems.push("second marked is the same sentence as the first example");
  }
  return [...problems, ...markProblems("second marked", second.marked, card)];
}

/** Checks the brackets around the word in an example (D44). */
function markProblems(label: string, marked: string, card: Fields): string[] {
  const { marks, problems } = readMarks(label, marked);
  if (marks.length === 0 && problems.length === 0) {
    return [`${label} must have at least one word in brackets`];
  }
  if (marks.length === 0) return problems;

  const sentence = withoutBrackets(marked);
  const found = knownForms(card).flatMap((form) =>
    positionsOf(form, sentence).map((start) => ({ form, start, end: start + form.length })),
  );
  const isCovered = found.some((word) =>
    marks.some((mark) => mark.start <= word.start && word.end <= mark.end),
  );
  if (found.length > 0 && !isCovered) {
    const forms = [...new Set(found.map(({ form }) => `"${form}"`))].join(" or ");
    problems.push(`${label} must mark ${forms}`);
  }
  return problems;
}

/** The forms of the word that the card names, without "sich", "hat", and "ist". */
function knownForms({ de, plural, feminine, forms }: Fields): string[] {
  const verbForms = isText(forms) ? forms.split(",") : [];
  return [de, plural, feminine, ...verbForms]
    .filter((form) => typeof form === "string")
    .map((form) => form.trim().replace(/^(hat|ist) /, "").replace(/^sich | sich\b/, ""))
    .filter(isText);
}

/**
 * Where the text stands as whole words in the sentence. Upper and lower case are ignored, because
 * of words at the start of a sentence. So the verb "essen" is also found in the noun "Das Essen":
 * if that gives a wrong error, use another example sentence.
 */
function positionsOf(text: string, sentence: string): number[] {
  const positions: number[] = [];
  const word = text.toLowerCase();
  const words = sentence.toLowerCase();
  for (let at = words.indexOf(word); at !== -1; at = words.indexOf(word, at + 1)) {
    if (isWholeWords(sentence, at, at + word.length)) positions.push(at);
  }
  return positions;
}

export function textProblems(label: string, text: unknown): string[] {
  if (!isText(text)) return [`${label} is missing, empty, or has spaces around it`];
  const problems: string[] = [];
  if (text.includes("\u2014")) problems.push(`${label} contains an em dash`);
  // Letters like "ä" can be stored in two ways that look the same but are not equal.
  if (text !== text.normalize("NFC")) problems.push(`${label} is not in the Unicode form NFC`);
  return problems;
}

export function unknownFieldProblems(part: Fields, known: string[], label = ""): string[] {
  return Object.keys(part)
    .filter((field) => !known.includes(field))
    .map((field) => `${label}has the unknown field "${field}"`);
}
