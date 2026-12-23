// Reads the questions from the ordinance page (EinbTestV, Anlage 1) and compares them with ours.
import { createHash } from "node:crypto";
import { expectedIds } from "./parse-catalog.ts";

export type PlainQuestion = {
  id: string;
  texts: string[]; // the question, then the 4 answers
};

export type OrdinanceQuestion = PlainQuestion & { hasImage: boolean };

// Exception: the ordinance numbers question 3 of Brandenburg as a second question 2.
const WRONG_NUMBERS: Record<string, string> = { "bb-003": "2" };

function decodeEntities(text: string): string {
  const decoded = text.replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)));
  if (/&\w+;/.test(decoded)) throw new Error(`Unknown HTML entity in "${decoded}"`);
  return decoded;
}

const clean = (html: string) =>
  decodeEntities(html.replace(/<(br|div|dl|dd|table|td)\b[^>]*>/g, " ").replace(/<[^>]*>/g, ""))
    .replace(/\s+/g, " ")
    .trim();

export function parseOrdinance(html: string): OrdinanceQuestion[] {
  const start = html.search(/<div[^>]*>Allgemeine Fragen<\/div>/);
  const end = html.indexOf('<div id="fusszeile">');
  if (start === -1 || end === -1) throw new Error("The ordinance page has another structure");

  const [before, ...parts] = html
    .slice(start, end)
    // The headings are the only text between two questions.
    .replace(/<div[^>]*>(Allgemeine Fragen|Teil II|Fragen f&#252;r das Bundesland [^<]*)<\/div>/g, "")
    .split(/<dt[^>]*>(\d+)\.<\/dt>/);
  if (clean(before) !== "") throw new Error(`Unexpected text "${clean(before)}"`);

  const ids = expectedIds();
  if (parts.length !== ids.length * 2) {
    throw new Error(`${parts.length / 2} questions in the ordinance instead of ${ids.length}`);
  }

  return ids.map((id, i) => {
    const number = parts[i * 2];
    if (number !== (WRONG_NUMBERS[id] ?? String(Number(id.slice(-3))))) {
      throw new Error(`${id}: the ordinance has the number ${number}`);
    }
    // Both checkbox characters, and the circled numbers that label images.
    const texts = parts[i * 2 + 1]
      .replace(/<span class="Formel">&#931[2-5];<\/span>/g, "")
      .split(/<span class="Formel">&#(?:9633|9744);<\/span>/)
      .map(clean);
    if (texts.length !== 5 || texts.includes("")) {
      throw new Error(`${id}: the ordinance does not have a question and 4 answers`);
    }
    return { id, texts, hasImage: parts[i * 2 + 1].includes("<img") };
  });
}

// Identifies one exact difference, so that any later change in either text is noticed.
export function fingerprint(ours: string[], theirs: string[]): string {
  return createHash("sha256").update(JSON.stringify([ours, theirs])).digest("hex").slice(0, 12);
}

// Returns every problem. `explained` maps question ids to the fingerprint of a known difference.
export function compareQuestions(
  ours: PlainQuestion[],
  theirs: PlainQuestion[],
  explained: Record<string, string>,
): string[] {
  const problems: string[] = [];
  const ids = (questions: PlainQuestion[]) => questions.map((question) => question.id).join();
  if (ids(ours) !== ids(theirs)) return ["The question ids or their order are different"];

  ours.forEach(({ id, texts }, i) => {
    const other = theirs[i].texts;
    const isEqual = JSON.stringify(texts) === JSON.stringify(other);
    if (isEqual && explained[id]) {
      problems.push(`${id}: listed as different, but the texts are equal`);
    } else if (!isEqual && explained[id] !== fingerprint(texts, other)) {
      problems.push(
        `${id}: ${explained[id] ? "not the explained difference" : "unexplained difference"} ` +
          `(fingerprint ${fingerprint(texts, other)})\n${describeDifference(texts, other)}`,
      );
    }
  });
  for (const id of Object.keys(explained)) {
    if (!ours.some((question) => question.id === id)) problems.push(`${id}: unknown id`);
  }
  return problems;
}

export function describeDifference(ours: string[], theirs: string[]): string {
  return Array.from({ length: Math.max(ours.length, theirs.length) }, (_, i) => i)
    .filter((i) => ours[i] !== theirs[i])
    .map((i) => `  ${i === 0 ? "question" : `answer ${i}`}\n    ours:      ${ours[i]}\n    ordinance: ${theirs[i]}`)
    .join("\n");
}
