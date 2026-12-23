// Puts a batch of draft translations into the questions.
import type { Question } from "../src/citizenship/question.ts";

type Translation = { tr: string; en: string };
export type TranslatedQuestion = {
  id: string;
  text: Translation;
  answers: Translation[]; // in the order of the German answers
  explanation: Translation;
  imageAlt?: Translation; // required for image questions, not allowed for others
};

function checkFields(name: string, value: unknown, fields: string[]) {
  const found = typeof value === "object" && value !== null ? Object.keys(value) : [];
  const missing = fields.filter((field) => !found.includes(field));
  const unknown = found.filter((field) => !fields.includes(field));
  if (missing.length > 0) throw new Error(`${name}: ${missing.join(", ")} missing`);
  if (unknown.length > 0) throw new Error(`${name}: unknown field ${unknown.join(", ")}`);
}

function translation(name: string, value: Translation): Translation {
  checkFields(name, value, ["tr", "en"]);
  const { tr, en } = value;
  for (const text of [tr, en]) {
    if (typeof text !== "string" || text.trim() === "") throw new Error(`${name}: empty text`);
  }
  return { tr, en };
}

function translate(question: Question, batch: TranslatedQuestion): Question {
  const { id, scope, state, number, topic, correctIndex, image } = question;
  if (question.translationStatus === "reviewed") throw new Error(`${id}: already reviewed`);
  const fields = ["id", "text", "answers", "explanation", ...(image ? ["imageAlt"] : [])];
  checkFields(id, batch, fields);
  if (!Array.isArray(batch.answers) || batch.answers.length !== question.answers.length) {
    throw new Error(`${id}: expected ${question.answers.length} answers`);
  }
  const translated: Question = {
    id,
    scope,
    ...(state && { state }),
    number,
    ...(topic && { topic }),
    text: { ...question.text, ...translation(`${id} text`, batch.text) },
    answers: question.answers.map((answer, i) => ({
      ...answer,
      ...translation(`${id} answer ${i + 1}`, batch.answers[i]),
    })),
    correctIndex,
    explanation: translation(`${id} explanation`, batch.explanation),
    ...(image && {
      image,
      imageAlt: translation(`${id} imageAlt`, batch.imageAlt as Translation),
    }),
    translationStatus: "draft",
  };
  // For a field that is added to the model later.
  const lost = Object.keys(question).filter((field) => !(field in translated));
  if (lost.length > 0) throw new Error(`${id}: would lose ${lost.join(", ")}`);
  return translated;
}

/** Never changes the German data. Stops at reviewed content, and at drafts without `replace`. */
export function addTranslations(
  questions: Question[],
  batch: TranslatedQuestion[],
  replace = false,
): Question[] {
  const byId = new Map(batch.map((entry) => [entry.id, entry]));
  if (byId.size !== batch.length) throw new Error("The batch has the same id twice");
  for (const id of byId.keys()) {
    if (!questions.some((question) => question.id === id)) throw new Error(`Unknown id "${id}"`);
  }
  const drafts = questions
    .filter(({ id, translationStatus }) => translationStatus === "draft" && byId.has(id))
    .map(({ id }) => id);
  if (drafts.length > 0 && !replace) throw new Error(`Already translated: ${drafts.join(", ")}`);
  return questions.map((question) => {
    const entry = byId.get(question.id);
    return entry ? translate(question, entry) : question;
  });
}
