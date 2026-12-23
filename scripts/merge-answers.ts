// Run with `node scripts/merge-answers.ts`. Paths are relative to the project folder.
// Adds `correctIndex` from the saved test centre pages to the parsed questions and writes
// content/citizenship/questions.json. Takes nothing else from the test centre.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { Question } from "../src/citizenship/question.ts";
import { EXPLAINED_ANSWER_DIFFERENCES } from "./explained-answer-differences.ts";
import type { CatalogQuestion } from "./parse-catalog.ts";
import { PARSED_QUESTIONS } from "./sources.ts";
import { addCorrectIndex, parsePage, TEST_CENTRE_FOLDER } from "./test-centre.ts";

const QUESTIONS_FILE = "content/citizenship/questions.json";

// Later steps add images and translations to the same file.
if (existsSync(QUESTIONS_FILE)) {
  const existing = JSON.parse(readFileSync(QUESTIONS_FILE, "utf8")) as Question[];
  if (existing.some((question) => question.translationStatus !== "none" || question.image)) {
    throw new Error(`${QUESTIONS_FILE} has images or translations, which this script would delete`);
  }
}

const parsed = JSON.parse(readFileSync(PARSED_QUESTIONS, "utf8")) as CatalogQuestion[];
const explained: Record<string, string> = Object.assign(
  {},
  ...EXPLAINED_ANSWER_DIFFERENCES.map((group) => group.questions),
);

const problems: string[] = [];
const questions = parsed.flatMap((question) => {
  try {
    const html = readFileSync(`${TEST_CENTRE_FOLDER}/${question.id}.html`, "utf8");
    return [addCorrectIndex(question, parsePage(html), explained)];
  } catch (error) {
    problems.push(`${question.id}: ${String(error)}`);
    return [];
  }
});

if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(`\nNothing was written. Problems: ${problems.length}`);
  process.exitCode = 1;
} else {
  mkdirSync(dirname(QUESTIONS_FILE), { recursive: true });
  writeFileSync(QUESTIONS_FILE, `${JSON.stringify(questions, null, 2)}\n`);
  console.log(`Wrote ${questions.length} questions to ${QUESTIONS_FILE}`);
}
