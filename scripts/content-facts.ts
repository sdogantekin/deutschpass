// Runs while Vite starts (vite.config.ts, vitest.config.ts), so that light pages
// know a few facts about the content without loading it (D46). Paths are
// relative to the project folder.
import { readdirSync, readFileSync } from "node:fs";
import type { DeckFile } from "../src/b1/card.ts";
import type { Tip } from "../src/b1/tip.ts";
import type { Question } from "../src/citizenship/question.ts";
import { summarizeContent } from "../src/summarize-content.ts";

export { compareTips } from "../src/summarize-content.ts";

const QUESTIONS_FILE = "content/citizenship/questions.json";
const DECKS_FOLDER = "content/b1/decks";
const TIPS_FOLDER = "content/b1/tips";

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(file, "utf8")) as T;
}

function readFolder<T>(folder: string): T[] {
  return readdirSync(folder)
    .filter((name) => name.endsWith(".json"))
    .map((name) => readJson<T>(`${folder}/${name}`));
}

/** For `define` in the config files. src/content-facts-data.ts reads it. */
export function defineContentFacts(): Record<string, string> {
  const facts = summarizeContent(
    readJson<Question[]>(QUESTIONS_FILE),
    readFolder<DeckFile>(DECKS_FOLDER),
    readFolder<Tip>(TIPS_FOLDER),
  );
  return { __CONTENT_FACTS__: JSON.stringify(facts) };
}
