import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const CONTENT = join(__dirname, "../../content/b1");

/** Instead of require.context, which Jest does not know. */
export function readFolder<T>(folder: "decks" | "tips" | "texts"): T[] {
  return readdirSync(join(CONTENT, folder))
    .filter((name) => name.endsWith(".json"))
    .map((name) => JSON.parse(readFileSync(join(CONTENT, folder, name), "utf8")) as T);
}
