// Runs while Vite starts (vite.config.ts, vitest.config.ts), so that light pages
// know a few facts about the content without loading it (D46). Paths are
// relative to the project folder.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import type { DeckFile } from "../src/b1/card.ts";
import type { B1Text, TextData } from "../src/b1/text.ts";
import type { Tip } from "../src/b1/tip.ts";
import type { Question } from "../src/citizenship/question.ts";
import { summarizeContent } from "../src/summarize-content.ts";
import { cardRecordings, type AudioIndex } from "./audio.ts";

export { compareTips } from "../src/summarize-content.ts";

const QUESTIONS_FILE = "content/citizenship/questions.json";
const DECKS_FOLDER = "content/b1/decks";
const TIPS_FOLDER = "content/b1/tips";
const TEXTS_FOLDER = "content/b1/texts";
const AUDIO_FOLDER = "content/b1/audio";

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(file, "utf8")) as T;
}

function readFolder<T>(folder: string): T[] {
  return readdirSync(folder)
    .filter((name) => name.endsWith(".json"))
    .map((name) => readJson<T>(`${folder}/${name}`));
}

/** The texts of the site: those to listen to only with their recording (D82). */
export function readTexts(): B1Text[] {
  const recordings = readJson<AudioIndex>(`${AUDIO_FOLDER}/texts.json`);
  return readFolder<B1Text>(TEXTS_FOLDER).filter(
    ({ kind, slug }) =>
      kind === "read" ||
      (recordings[slug]?.seconds > 0 && existsSync(`${AUDIO_FOLDER}/texts/${slug}.m4a`)),
  );
}

function textDataOf(texts: B1Text[], decks: DeckFile[]): TextData {
  const recordings = readJson<AudioIndex>(`${AUDIO_FOLDER}/texts.json`);
  const ids = new Set(texts.flatMap(({ words }) => words.map((word) => "card" in word && word.card)));
  return {
    cards: Object.fromEntries(
      decks
        .flatMap(({ cards }) => cards)
        .filter(({ id }) => ids.has(id))
        .map(({ id, de, pos, article, plural, only, forms, tr, en }) => [
          id,
          { de, pos, article, plural, only, forms, tr, en },
        ]),
    ),
    seconds: Object.fromEntries(
      texts.flatMap(({ slug }) => (recordings[slug] ? [[slug, recordings[slug].seconds]] : [])),
    ),
  };
}

/** The recordings that the cards should have, but do not have. */
function missingAudio(decks: DeckFile[]): string[] {
  return Object.keys(cardRecordings(decks.flatMap(({ cards }) => cards)))
    .map((name) => `cards/${name}`)
    .filter((name) => !existsSync(`${AUDIO_FOLDER}/${name}.m4a`));
}

/**
 * For `define` in the config files. src/content-facts-data.ts, src/b1/text-data.ts, and
 * src/lib/audio-files.ts read it.
 */
export function defineContentFacts(): Record<string, string> {
  const decks = readFolder<DeckFile>(DECKS_FOLDER);
  const texts = readTexts();
  const facts = summarizeContent(
    readJson<Question[]>(QUESTIONS_FILE),
    decks,
    readFolder<Tip>(TIPS_FOLDER),
    texts,
  );
  return {
    __CONTENT_FACTS__: JSON.stringify(facts),
    __TEXT_DATA__: JSON.stringify(textDataOf(texts, decks)),
    __MISSING_AUDIO__: JSON.stringify(missingAudio(decks)),
  };
}
