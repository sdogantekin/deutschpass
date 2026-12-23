// Run with `npm run validate:content`. Paths are relative to the project folder.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { validateDecks } from "./validate-decks.ts";
import { validateQuestions } from "./validate-questions.ts";

const QUESTIONS_FILE = "content/citizenship/questions.json";
const IMAGES_FOLDER = "public/images/questions";
const DECKS_FOLDER = "content/b1/decks";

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

function findDeckProblems(): string[] {
  if (!existsSync(DECKS_FOLDER)) return [];

  const problems: string[] = [];
  const decks: { name: string; data: unknown }[] = [];
  for (const name of readdirSync(DECKS_FOLDER).filter((name) => name.endsWith(".json"))) {
    const result = readJson(`${DECKS_FOLDER}/${name}`);
    if ("problem" in result) problems.push(result.problem);
    else decks.push({ name, data: result.data });
  }
  return [...problems, ...validateDecks(decks)];
}

const problems = [...findQuestionProblems(), ...findDeckProblems()];
if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(`\nContent is not valid. Problems: ${problems.length}`);
  process.exitCode = 1;
} else {
  console.log("Content is valid.");
}
