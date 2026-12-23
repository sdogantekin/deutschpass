// Run with `node scripts/parse-bamf-pdf.ts`. Paths are relative to the project folder.
// Needs the PDF from docs/sources.md and `pdftotext` (part of Poppler, `brew install poppler`).
// Writes the 460 questions without `correctIndex` to .sources/.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { parseCatalog } from "./parse-catalog.ts";
import { BAMF_PDF, PARSED_QUESTIONS, readSource } from "./sources.ts";

const pdf = readSource(BAMF_PDF);
const text = execFileSync("pdftotext", ["-layout", "-enc", "UTF-8", "-eol", "unix", "-", "-"], {
  input: pdf,
  encoding: "utf8",
  maxBuffer: 10_000_000,
});
const questions = parseCatalog(text);
writeFileSync(PARSED_QUESTIONS, `${JSON.stringify(questions, null, 2)}\n`);
console.log(`Wrote ${questions.length} questions to ${PARSED_QUESTIONS}`);
