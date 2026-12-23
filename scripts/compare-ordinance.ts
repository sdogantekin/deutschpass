// Run with `node scripts/compare-ordinance.ts [file] [--list]`. Paths are relative to the project folder.
// Compares the German text with the ordinance and exits with 1 if there is an unexplained difference.
// Without a file, it checks the output of parse-bamf-pdf.ts. `--list` prints all explained differences.
import { readFileSync } from "node:fs";
import { EXPLAINED_DIFFERENCES } from "./explained-differences.ts";
import { compareQuestions, describeDifference, parseOrdinance } from "./ordinance.ts";
import type { CatalogQuestion } from "./parse-catalog.ts";
import { IMAGE_QUESTION_IDS } from "./parse-catalog.ts";
import { ORDINANCE_HTML, PARSED_QUESTIONS, readSource } from "./sources.ts";

const args = process.argv.slice(2);
const file = args.find((arg) => arg !== "--list") ?? PARSED_QUESTIONS;

const questions = JSON.parse(readFileSync(file, "utf8")) as CatalogQuestion[];
const ours = questions.map(({ id, text, answers }) => ({
  id,
  texts: [text.de, ...answers.map((answer) => answer.de)],
}));
const theirs = parseOrdinance(readSource(ORDINANCE_HTML).toString("latin1"));

const explained = Object.assign({}, ...EXPLAINED_DIFFERENCES.map((group) => group.questions));
const problems = compareQuestions(ours, theirs, explained);

const withImage = theirs.filter((question) => question.hasImage).map((question) => question.id);
if (withImage.join() !== IMAGE_QUESTION_IDS.join()) {
  problems.push("IMAGE_QUESTION_IDS does not match the questions with images in the ordinance");
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(`\n${file} does not match the ordinance. Problems: ${problems.length}`);
  process.exitCode = 1;
} else {
  for (const { reason, questions: group } of EXPLAINED_DIFFERENCES) {
    console.log(`${Object.keys(group).length} explained: ${reason}`);
    if (!args.includes("--list")) continue;
    for (const id of Object.keys(group)) {
      const i = ours.findIndex((question) => question.id === id);
      console.log(`${id}\n${describeDifference(ours[i].texts, theirs[i].texts)}`);
    }
  }
  const equal = ours.length - Object.keys(explained).length;
  console.log(`${equal} equal. All ${ours.length} questions match or have an explained difference.`);
}
