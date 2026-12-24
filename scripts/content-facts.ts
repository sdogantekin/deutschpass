// Runs while Vite starts (vite.config.ts, vitest.config.ts), so that light pages
// know a few facts about the content without loading it (D46). Paths are
// relative to the project folder.
import { readdirSync, readFileSync } from "node:fs";
import type { DeckFile } from "../src/b1/card.ts";
import { TIP_GROUPS, type Tip } from "../src/b1/tip.ts";
import type { Question } from "../src/citizenship/question.ts";
import type { ContentFacts, TipSummary } from "../src/content-facts.ts";

const QUESTIONS_FILE = "content/citizenship/questions.json";
const DECKS_FOLDER = "content/b1/decks";
const TIPS_FOLDER = "content/b1/tips";
const FIRST_QUESTION = "gen-006";
const ANY_STATE = "be"; // validate:content checks that all states have the same number

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(file, "utf8")) as T;
}

function readFolder<T>(folder: string): T[] {
  return readdirSync(folder)
    .filter((name) => name.endsWith(".json"))
    .map((name) => readJson<T>(`${folder}/${name}`));
}

function summaryOf({ slug, group, order, title, description }: Tip): TipSummary {
  return { slug, group, order, title, description };
}

/** Sorts by group, then by order. */
export function compareTips(
  a: Pick<Tip, "group" | "order">,
  b: Pick<Tip, "group" | "order">,
): number {
  return TIP_GROUPS.indexOf(a.group) - TIP_GROUPS.indexOf(b.group) || a.order - b.order;
}

function readContentFacts(): ContentFacts {
  const questions = readJson<Question[]>(QUESTIONS_FILE);
  const firstQuestion = questions.find(({ id }) => id === FIRST_QUESTION);
  if (!firstQuestion) {
    throw new Error(`${QUESTIONS_FILE} has no question ${FIRST_QUESTION}`);
  }
  const decks = readFolder<DeckFile>(DECKS_FOLDER);
  return {
    firstQuestion,
    generalCount: questions.filter(({ scope }) => scope === "general").length,
    stateCount: questions.filter(({ state }) => state === ANY_STATE).length,
    cardIds: decks.flatMap(({ cards }) => cards).map(({ id }) => id),
    deckTitles: Object.fromEntries(decks.map(({ id, title: { tr, en } }) => [id, { tr, en }])),
    tips: readFolder<Tip>(TIPS_FOLDER)
      .map(summaryOf)
      .sort(compareTips),
  };
}

/** For `define` in the config files. src/content-facts.ts reads it. */
export function defineContentFacts(): Record<string, string> {
  return { __CONTENT_FACTS__: JSON.stringify(readContentFacts()) };
}
