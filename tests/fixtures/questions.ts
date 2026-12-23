import { IMAGE_QUESTION_IDS } from "../../scripts/parse-catalog";
import { STATE_CODES, type Question, type StateCode } from "../../src/citizenship/question";

// Invented questions. None of this is official content, except which questions have an image.

export const IMAGE_FILES = IMAGE_QUESTION_IDS.map((id) => `${id}.png`);

function createQuestion(number: number, state?: StateCode): Question {
  const id = `${state ?? "gen"}-${String(number).padStart(3, "0")}`;
  return {
    id,
    scope: state ? "state" : "general",
    ...(state && { state }),
    number,
    text: { de: `Erfundene Frage ${id}?` },
    answers: ["A", "B", "C", "D"].map((letter) => ({ de: `Erfundene Antwort ${letter}` })),
    correctIndex: number % 4,
    ...(IMAGE_QUESTION_IDS.includes(id) && { image: `${id}.png` }),
    translationStatus: "none",
  };
}

/** A valid catalog with 300 general questions and 10 per state. */
export function createCatalog(): Question[] {
  const numbers = (count: number) => Array.from({ length: count }, (_, index) => index + 1);
  return [
    ...numbers(300).map((number) => createQuestion(number)),
    ...STATE_CODES.flatMap((state) => numbers(10).map((number) => createQuestion(number, state))),
  ];
}

export function withTranslations(
  question: Question,
  translationStatus: "draft" | "reviewed",
): Question {
  const translated = { tr: "Uydurma metin", en: "Invented text" };
  return {
    ...question,
    text: { ...question.text, ...translated },
    answers: question.answers.map((answer, index) => ({
      ...answer,
      tr: `Uydurma cevap ${index + 1}`,
      en: `Invented answer ${index + 1}`,
    })),
    explanation: translated,
    ...(question.image && { imageAlt: translated }),
    translationStatus,
  };
}
