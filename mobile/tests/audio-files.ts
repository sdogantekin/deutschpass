import { existsSync } from "node:fs";
import { join } from "node:path";

/** Names of recordings that a test wants to be without. */
export const missing = new Set<string>();

/** Instead of require.context, which Jest does not know. The name stands for the file. */
export const audioFile = (name: string) =>
  !missing.has(name) && existsSync(join(__dirname, "../../content/b1/audio", `${name}.m4a`))
    ? name
    : undefined;
