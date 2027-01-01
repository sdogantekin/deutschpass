import { existsSync } from "node:fs";
import { join } from "node:path";

/** Instead of require.context, which Jest does not know. The name stands for the file. */
export const audioFile = (name: string) =>
  existsSync(join(__dirname, "../../content/b1/audio", `${name}.m4a`)) ? name : undefined;
