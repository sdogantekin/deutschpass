import { readdirSync } from "node:fs";
import type { Config } from "@react-router/dev/config";
import { readTexts } from "./scripts/content-facts.ts";

/** The file names in a content folder, without ".json". */
function namesIn(folder: string): string[] {
  return readdirSync(folder)
    .filter((name) => name.endsWith(".json"))
    .map((name) => name.slice(0, -".json".length));
}

export default {
  appDirectory: "src",
  ssr: false,
  // The static paths leave out decks, tips, and texts, because their routes have a parameter
  // (D32, D56, D82).
  prerender({ getStaticPaths }) {
    const pages = [
      ...namesIn("content/b1/decks").map((id) => `b1/cards/${id}`),
      ...namesIn("content/b1/tips").map((slug) => `b1/lessons/${slug}`),
      ...readTexts().map(({ slug }) => `b1/texts/${slug}`),
    ];
    return [
      ...getStaticPaths(),
      ...pages.flatMap((page) => [`/tr/${page}`, `/en/${page}`]),
    ];
  },
} satisfies Config;
