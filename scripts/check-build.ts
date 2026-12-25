// Runs after the build. The first load of German B1 must not contain the cards. They
// are one large file for the pages of a deck, the mixed deck, and the game (D67). And
// the service worker must store the whole app (D69).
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

/** What the list in sw.js has too few or too many, by the files of the build. */
export function offlineProblems(worker: string, files: string[]): string[] {
  const list = /const FILES = (\{.*\});/.exec(worker)?.[1];
  if (!list) return ["sw.js has no list of files"];
  const listed = Object.keys(JSON.parse(list) as Record<string, string>);
  const wanted = files
    .map((file) => `/${file}`)
    .filter((path) => /^\/(assets|images)\/|\/index\.html$/.test(path))
    .map((path) => path.replace(/\/index\.html$/, "") || "/");
  return [
    ...wanted.filter((path) => !listed.includes(path)).map((path) => `sw.js misses ${path}`),
    ...listed.filter((path) => !wanted.includes(path)).map((path) => `sw.js has ${path}`),
  ];
}

/** Words in the visible text of a page that no visitor may see. */
export function leftovers(html: string): string[] {
  const text = html.replace(/<(script|style)\b.*?<\/\1>|<[^>]+>/gs, " ");
  return text.match(/\b(draft|placeholder|todo|taslak)\b|\{\{?\w+\}|vercel\.app/gi) ?? [];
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

  for (const file of readdirSync(CLIENT, { recursive: true, encoding: "utf8" })) {
    if (!file.endsWith(".html")) continue;
    const words = leftovers(read(`/${file}`));
    if (words.length > 0) throw new Error(`${file} still says: ${words.join(", ")}`);
  }
  console.log("No page has a placeholder.");

  const worker = read("/sw.js");
  if (!worker.includes("unregister()")) {
    const files = readdirSync(CLIENT, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map(({ parentPath, name }) => `${parentPath}/${name}`.slice(CLIENT.length + 1));
    const problems = offlineProblems(worker, files);
    if (problems.length > 0) throw new Error(problems.join("\n"));
    console.log("The whole app is in the list for offline use.");
  }
}
