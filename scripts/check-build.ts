// Runs after the build: the first load of German B1 must not contain the cards. They
// are one large file for the pages of a deck, the mixed deck, and the game (D67).
import { readdirSync, readFileSync } from "node:fs";
import type { DeckFile } from "../src/b1/card.ts";

const CLIENT = "build/client";
const DECKS = "content/b1/decks";

const read = (path: string) => readFileSync(`${CLIENT}${path}`, "utf8");

function filesIn(file: string, text: string): string[] {
  if (file.endsWith(".html")) {
    return [
      ...text.matchAll(/<(?:link|script)\b[^>]*?(?:href|src)="(\/assets\/[^"]+)"/g),
      ...text.matchAll(/\bimport\b[^;"']*["'](\/assets\/[^"']+)["']/g),
    ].map(([, path]) => path);
  }
  if (!file.endsWith(".js")) return [];
  return [...text.matchAll(/(?:\bfrom|\bimport)\s*["']\.\/([^"']+)["']/g)].map(
    ([, name]) => `/assets/${name}`,
  );
}

/** The page, its scripts and preloads, and everything these scripts import at once. */
export function filesAtStart(page: string, readFile = read): string[] {
  const files = [page];
  for (const file of files) {
    for (const path of filesIn(file, readFile(file))) {
      if (!files.includes(path)) files.push(path);
    }
  }
  return files;
}

export function filesWithCards(page: string, sentences: string[], readFile = read): string[] {
  return filesAtStart(page, readFile).filter((file) => {
    const text = readFile(file);
    return sentences.some((sentence) => text.includes(sentence));
  });
}

if (import.meta.main) {
  const sentences = readdirSync(DECKS)
    .filter((name) => name.endsWith(".json"))
    .flatMap((name) => {
      const { cards } = JSON.parse(readFileSync(`${DECKS}/${name}`, "utf8")) as DeckFile;
      return cards.map(({ exampleDe }) => exampleDe);
    });
  // The other way round too, so that the check cannot pass because it finds nothing.
  if (filesWithCards("/tr/b1/mixed/index.html", sentences).length === 0) {
    throw new Error("The mixed deck has no cards, or this check cannot find them.");
  }
  for (const page of ["/tr/b1/index.html", "/en/b1/index.html"]) {
    const files = filesWithCards(page, sentences);
    if (files.length > 0) throw new Error(`${page} loads the cards: ${files.join(", ")}`);
  }
  console.log("German B1 starts without the cards.");
}
