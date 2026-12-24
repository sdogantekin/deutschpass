// Run with `npm run validate:content`. Paths are relative to the project folder.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { validateDecks } from "./validate-decks.ts";
import { validateQuestions } from "./validate-questions.ts";
import { validateTips } from "./validate-tips.ts";

const QUESTIONS_FILE = "content/citizenship/questions.json";
const IMAGES_FOLDER = "public/images/questions";
const DECKS_FOLDER = "content/b1/decks";
const TIPS_FOLDER = "content/b1/tips";

function readJson(file: string): { data: unknown } | { problem: string } {
  try {
    return { data: JSON.parse(readFileSync(file, "utf8")) };
  } catch (error) {
    return { problem: `${file} cannot be read: ${String(error)}` };
  }
}

function findQuestionProblems(): string[] {
  if (!existsSync(QUESTIONS_FILE)) return [`${QUESTIONS_FILE} is missing`];

  const result = readJson(QUESTIONS_FILE);
  if ("problem" in result) return [result.problem];
  return validateQuestions(
    result.data,
    existsSync(IMAGES_FOLDER) ? readdirSync(IMAGES_FOLDER) : [],
  );
}

function jsonNames(folder: string): string[] {
  return existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith(".json")) : [];
}

type JsonFile = { name: string; data: unknown };

/** The problems of all JSON files in a folder. A missing folder has none. */
function findFolderProblems(folder: string, validate: (files: JsonFile[]) => string[]): string[] {
  const problems: string[] = [];
  const files: JsonFile[] = [];
  for (const name of jsonNames(folder)) {
    const result = readJson(`${folder}/${name}`);
    if ("problem" in result) problems.push(result.problem);
    else files.push({ name, data: result.data });
  }
  return [...problems, ...validate(files)];
}

const deckIds = jsonNames(DECKS_FOLDER).map((name) => name.replace(/\.json$/, ""));
const problems = [
  ...findQuestionProblems(),
  ...findFolderProblems(DECKS_FOLDER, validateDecks),
  ...findFolderProblems(TIPS_FOLDER, (files) => validateTips(files, deckIds)),
];
if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(`\nContent is not valid. Problems: ${problems.length}`);
  process.exitCode = 1;
} else {
  console.log("Content is valid.");
}
