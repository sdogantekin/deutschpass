// Run with `npm run validate:content`. Paths are relative to the project folder.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import type { Card } from "../src/b1/card.ts";
import { cardRecordings, textRecordings, validateAudio, type Recording } from "./audio.ts";
import { fieldsOf, validateDecks } from "./validate-decks.ts";
import { validateQuestions } from "./validate-questions.ts";
import { validateTexts } from "./validate-texts.ts";
import { validateTips } from "./validate-tips.ts";

const QUESTIONS_FILE = "content/citizenship/questions.json";
const IMAGES_FOLDER = "public/images/questions";
const DECKS_FOLDER = "content/b1/decks";
const TIPS_FOLDER = "content/b1/tips";
const TEXTS_FOLDER = "content/b1/texts";
const AUDIO_FOLDER = "content/b1/audio";

function readJson(file: string): { data: unknown } | { problem: string } {
  try {
    return { data: JSON.parse(readFileSync(file, "utf8")) };
  } catch (error) {
    return { problem: `${file} cannot be read: ${String(error)}` };
  }
}

function findQuestionProblems(): string[] {
  if (!existsSync(QUESTIONS_FILE)) return [`${QUESTIONS_FILE} is missing`];

  const result = readJson(QUESTIONS_FILE);
  if ("problem" in result) return [result.problem];
  return validateQuestions(
    result.data,
    existsSync(IMAGES_FOLDER) ? readdirSync(IMAGES_FOLDER) : [],
  );
}

function jsonNames(folder: string): string[] {
  return existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith(".json")) : [];
}

type JsonFile = { name: string; data: unknown };

/** The problems of all JSON files in a folder. A missing folder has none. */
function findFolderProblems(folder: string, validate: (files: JsonFile[]) => string[]): string[] {
  const problems: string[] = [];
  const files: JsonFile[] = [];
  for (const name of jsonNames(folder)) {
    const result = readJson(`${folder}/${name}`);
    if ("problem" in result) problems.push(result.problem);
    else files.push({ name, data: result.data });
  }
  return [...problems, ...validate(files)];
}

function readAll<T>(folder: string): T[] {
  return jsonNames(folder).map((name) => JSON.parse(readFileSync(`${folder}/${name}`, "utf8")) as T);
}

/** Only when the cards and texts themselves have no problems. */
function findAudioProblems(): string[] {
  const check = (kind: "cards" | "texts", wanted: Record<string, Recording>): string[] => {
    const folder = `${AUDIO_FOLDER}/${kind}`;
    const index = existsSync(`${folder}.json`) ? readJson(`${folder}.json`) : { data: {} };
    if ("problem" in index) return [index.problem];
    return validateAudio(kind, wanted, index.data, existsSync(folder) ? readdirSync(folder) : []);
  };
  try {
    const cards = readAll<{ cards: Card[] }>(DECKS_FOLDER).flatMap((deck) => deck.cards);
    return [
      ...check("cards", cardRecordings(cards)),
      ...check("texts", textRecordings(readAll(TEXTS_FOLDER))),
    ];
  } catch (error) {
    return [String(error)]; // a text without a voice
  }
}

const deckIds = jsonNames(DECKS_FOLDER).map((name) => name.replace(/\.json$/, ""));
const cardIds = new Set(
  deckIds.flatMap((id) => {
    const result = readJson(`${DECKS_FOLDER}/${id}.json`);
    const cards = "data" in result && fieldsOf(result.data).cards;
    return Array.isArray(cards) ? cards.map((card) => fieldsOf(card).id) : [];
  }),
);
const problems = [
  ...findQuestionProblems(),
  ...findFolderProblems(DECKS_FOLDER, validateDecks),
  ...findFolderProblems(TIPS_FOLDER, (files) => validateTips(files, deckIds)),
  ...findFolderProblems(TEXTS_FOLDER, (files) => validateTexts(files, cardIds)),
];
if (problems.length === 0) problems.push(...findAudioProblems());
if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(`\nContent is not valid. Problems: ${problems.length}`);
  process.exitCode = 1;
} else {
  console.log("Content is valid.");
}
