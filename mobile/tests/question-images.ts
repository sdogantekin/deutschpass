import { readdirSync } from "node:fs";
import { join } from "node:path";

/** Instead of require.context, which Jest does not know. */
export const QUESTION_IMAGES = Object.fromEntries(
  readdirSync(join(__dirname, "../../public/images/questions")).map((name) => [
    name,
    { uri: name, width: 800, height: 600 },
  ]),
);
