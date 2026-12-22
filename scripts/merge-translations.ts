// Run with `node scripts/merge-translations.ts <batch file> [--replace]`. Paths are relative to the
// project folder. Adds draft translations to content/citizenship/questions.json.
// Batch files belong in .sources/translations/ (not in Git) and are only for the first merge. Make
// corrections in questions.json. The script stops if a question already has a draft, because the
// batch would undo corrections. `--replace` replaces these drafts.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import type { Question } from "../src/citizenship/question.ts";
import type { TranslatedQuestion } from "./translations.ts";
import { addTranslations } from "./translations.ts";
import { validateQuestions } from "./validate-questions.ts";

const QUESTIONS_FILE = "content/citizenship/questions.json";
const IMAGES_FOLDER = "public/images/questions";

const args = process.argv.slice(2);
const files = args.filter((arg) => arg !== "--replace");
if (files.length !== 1 || files[0].startsWith("-")) {
  throw new Error("Usage: node scripts/merge-translations.ts <batch file> [--replace]");
}

const questions = JSON.parse(readFileSync(QUESTIONS_FILE, "utf8")) as Question[];
const batch = JSON.parse(readFileSync(files[0], "utf8")) as TranslatedQuestion[];
const merged = addTranslations(questions, batch, args.includes("--replace"));

const problems = validateQuestions(merged, readdirSync(IMAGES_FOLDER));
if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(`\nNothing was written. Problems: ${problems.length}`);
  process.exitCode = 1;
} else {
  writeFileSync(QUESTIONS_FILE, `${JSON.stringify(merged, null, 2)}\n`);
  console.log(`Merged ${batch.length} questions`);
}
