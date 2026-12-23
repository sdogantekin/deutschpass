import { readdirSync } from "node:fs";
import type { Config } from "@react-router/dev/config";

export default {
  appDirectory: "src",
  ssr: false,
  // The static paths leave out the decks, because their route has a parameter (D32).
  prerender({ getStaticPaths }) {
    const decks = readdirSync("content/b1/decks")
      .filter((name) => name.endsWith(".json"))
      .map((name) => name.slice(0, -".json".length));
    return [
      ...getStaticPaths(),
      ...decks.flatMap((id) => [`/tr/b1/cards/${id}`, `/en/b1/cards/${id}`]),
    ];
  },
} satisfies Config;
