import { CARD_STATUSES } from "../src/b1/card.ts";
import {
  fieldsOf,
  isOneOf,
  isText,
  textProblems,
  unknownFieldProblems,
  wordProblems,
} from "./validate-decks.ts";

const TEXT_FIELDS = [
  "slug",
  "kind",
  "order",
  "status",
  "title",
  "situation",
  "paragraphs",
  "questions",
  "words",
];
const QUESTION_FIELDS = [
  "id",
  "kind",
  "de",
  "answer",
  "distractors",
  "proof",
  "explanation",
];
const WORD_FIELDS = [
  "de",
  "pos",
  "article",
  "plural",
  "only",
  "forms",
  "tr",
  "en",
];

const listOf = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : [];

/** Returns all problems of the texts to read and to listen to. An empty list: they are valid. */
export function validateTexts(
  files: { name: string; data: unknown }[],
  cardIds: ReadonlySet<unknown>,
): string[] {
  const problems: string[] = [];
  const places = new Set<string>();

  for (const { name, data } of files) {
    const text = fieldsOf(data);
    const add = (...found: string[]) =>
      problems.push(...found.map((problem) => `${name}: ${problem}`));
    /** A text in each of these languages. */
    const addTexts = (label: string, value: unknown, languages: string[]) => {
      const part = fieldsOf(value);
      for (const language of languages) {
        add(...textProblems(`${label} (${language})`, part[language]));
      }
      add(...unknownFieldProblems(part, languages, `${label} `));
    };

    if (`${String(text.slug)}.json` !== name) add("slug must be the file name");
    if (!isOneOf(text.kind, ["read", "listen"]))
      add('kind must be "read" or "listen"');
    if (!isOneOf(text.status, CARD_STATUSES)) {
      add(`status must be one of: ${CARD_STATUSES.join(", ")}`);
    }
    const place = `${String(text.kind)} ${String(text.order)}`;
    if (!Number.isInteger(text.order)) add("order must be a whole number");
    else if (places.has(place))
      add(`order ${String(text.order)} is used twice for its kind`);
    places.add(place);
    addTexts("title", text.title, ["de", "tr", "en"]);
    addTexts("situation", text.situation, ["tr", "en"]);
    add(...unknownFieldProblems(text, TEXT_FIELDS));

    const paragraphs = listOf(text.paragraphs);
    if (paragraphs.length === 0)
      add("paragraphs must be a list that is not empty");
    paragraphs.forEach((paragraph, index) =>
      addTexts(`paragraph ${index + 1}`, paragraph, ["de", "tr", "en"]),
    );

    const german = paragraphs.map((paragraph) => fieldsOf(paragraph).de);
    if (new Set(german).size < german.length)
      add("the same paragraph is there twice");

    const questions = listOf(text.questions);
    if (questions.length === 0)
      add("questions must be a list that is not empty");
    questions.forEach((value, index) => {
      const question = fieldsOf(value);
      const label = `question ${index + 1}`;
      if (question.id !== `${String(text.slug)}-${index + 1}`)
        add(`${label} has a wrong id`);
      add(...textProblems(`${label} de`, question.de));
      addTexts(`${label} explanation`, question.explanation, ["tr", "en"]);
      add(...unknownFieldProblems(question, QUESTION_FIELDS, `${label} `));

      if (question.kind === "trueFalse") {
        if (typeof question.answer !== "boolean")
          add(`${label} answer must be true or false`);
        if (question.distractors !== undefined)
          add(`${label} must not have distractors`);
      } else if (question.kind === "choice") {
        const options = [question.answer, ...listOf(question.distractors)];
        options.forEach((option) =>
          add(...textProblems(`${label} option`, option)),
        );
        if (options.length < 3) add(`${label} needs at least two distractors`);
        if (new Set(options).size < options.length)
          add(`${label} has the same option twice`);
      } else {
        add(`${label} kind must be "choice" or "trueFalse"`);
      }

      const proof = listOf(question.proof);
      if (proof.length === 0)
        add(`${label} proof must be a list that is not empty`);
      for (const part of proof) {
        const isThere = paragraphs.some((paragraph) => {
          const { de } = fieldsOf(paragraph);
          return isText(part) && isText(de) && de.includes(part);
        });
        if (!isThere) add(`${label} proof is not in the text: ${String(part)}`);
      }
    });

    if (!Array.isArray(text.words)) add("words must be a list");
    listOf(text.words).forEach((value, index) => {
      const word = fieldsOf(value);
      const label = `word ${index + 1}`;
      if ("card" in word) {
        if (!cardIds.has(word.card))
          add(`${label} has the unknown card "${String(word.card)}"`);
        add(...unknownFieldProblems(word, ["card"], `${label} `));
        return;
      }
      for (const field of ["de", "tr", "en"]) {
        add(...textProblems(`${label} ${field}`, word[field]));
      }
      add(...wordProblems(word).map((problem) => `${label}: ${problem}`));
      add(...unknownFieldProblems(word, WORD_FIELDS, `${label} `));
    });
  }
  return problems;
}
