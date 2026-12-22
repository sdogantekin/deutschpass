// Run with `npm run validate:content`. Paths are relative to the project folder.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { validateQuestions } from "./validate-questions.ts";

const QUESTIONS_FILE = "content/citizenship/questions.json";
const IMAGES_FOLDER = "public/images/questions";

function findProblems(): string[] {
  if (!existsSync(QUESTIONS_FILE)) return [`${QUESTIONS_FILE} is missing`];

  let questions: unknown;
  try {
    questions = JSON.parse(readFileSync(QUESTIONS_FILE, "utf8"));
  } catch (error) {
    return [`${QUESTIONS_FILE} cannot be read: ${String(error)}`];
  }
  return validateQuestions(questions, existsSync(IMAGES_FOLDER) ? readdirSync(IMAGES_FOLDER) : []);
}

const problems = findProblems();
if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(`\nContent is not valid. Problems: ${problems.length}`);
  process.exitCode = 1;
} else {
  console.log("Content is valid.");
}
