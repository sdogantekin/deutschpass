// Runs while Vite starts (vite.config.ts, vitest.config.ts), so that light pages
// know a few facts about the content without loading it (D46). Paths are
// relative to the project folder.
import { readdirSync, readFileSync } from "node:fs";
import type { DeckFile } from "../src/b1/card.ts";
import type { Question } from "../src/citizenship/question.ts";
import type { ContentFacts } from "../src/content-facts.ts";

const QUESTIONS_FILE = "content/citizenship/questions.json";
const DECKS_FOLDER = "content/b1/decks";
const FIRST_QUESTION = "gen-006";
const ANY_STATE = "be"; // validate:content checks that all states have the same number

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(file, "utf8")) as T;
}

function readContentFacts(): ContentFacts {
  const questions = readJson<Question[]>(QUESTIONS_FILE);
  const firstQuestion = questions.find(({ id }) => id === FIRST_QUESTION);
  if (!firstQuestion) {
    throw new Error(`${QUESTIONS_FILE} has no question ${FIRST_QUESTION}`);
  }
  return {
    firstQuestion,
    generalCount: questions.filter(({ scope }) => scope === "general").length,
    stateCount: questions.filter(({ state }) => state === ANY_STATE).length,
    cardIds: readdirSync(DECKS_FOLDER)
      .filter((name) => name.endsWith(".json"))
      .flatMap((name) => readJson<DeckFile>(`${DECKS_FOLDER}/${name}`).cards)
      .map(({ id }) => id),
  };
}

/** For `define` in the config files. src/content-facts.ts reads it. */
export function defineContentFacts(): Record<string, string> {
  return { __CONTENT_FACTS__: JSON.stringify(readContentFacts()) };
}
