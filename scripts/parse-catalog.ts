// Turns the text of the BAMF catalog (from `pdftotext -layout`) into questions.
// Anything it does not expect throws an error, so that no text is lost or mixed up silently.
import type { Question, StateCode } from "../src/citizenship/question.ts";
import { STATE_CODES } from "../src/citizenship/question.ts";

// The PDF does not contain the correct answers, so they are added in a later step.
export type CatalogQuestion = Omit<Question, "correctIndex">;

const STATE_NAMES: Record<StateCode, string> = {
  bw: "Baden-Württemberg",
  by: "Bayern",
  be: "Berlin",
  bb: "Brandenburg",
  hb: "Bremen",
  hh: "Hamburg",
  he: "Hessen",
  mv: "Mecklenburg-Vorpommern",
  ni: "Niedersachsen",
  nw: "Nordrhein-Westfalen",
  rp: "Rheinland-Pfalz",
  sl: "Saarland",
  sn: "Sachsen",
  st: "Sachsen-Anhalt",
  sh: "Schleswig-Holstein",
  th: "Thüringen",
};

const GENERAL_COUNT = 300;
const STATE_COUNT = 10;

// Exception: the PDF repeats the question number at the start of the question text.
const REPEATED_NUMBER = ["gen-184", "gen-206"];

// Exception: a caption stands between the image and the answers.
const CAPTIONS: Record<string, RegExp> = {
  "gen-055": /^© /,
  "gen-070": /^© /,
  "gen-130": /^In Anlehnung an /,
  "gen-181": /^© /,
  "gen-216": /^© /,
  "gen-235": /^© /,
};

// Exception: four images with a line of labels between question and answers.
const FOUR_IMAGES = ["gen-021", "gen-209", "gen-226", ...STATE_CODES.map((s) => `${s}-001`)];
const LABEL_LINE = /^Bild 1 +Bild 2 +Bild 3 +Bild 4$/;

// All questions with images, in catalog order. compare-ordinance.ts checks this list.
export const IMAGE_QUESTION_IDS = [
  ...["gen-021", "gen-055", "gen-070", "gen-130", "gen-176", "gen-181"],
  ...["gen-187", "gen-209", "gen-216", "gen-226", "gen-235"],
  ...STATE_CODES.flatMap((state) => [`${state}-001`, `${state}-008`]),
];

// The PDF uses two different checkbox characters. The first one is from a symbol font.
const ANSWER_LINE = /^( *([\uf0a3□]) +)(\S.*)$/;
const EXPECTED_TEXT = /^[\p{L}\d .,:?…"„“/()%=-]+$/u;

export function questionId(section: "gen" | StateCode, number: number): string {
  return `${section}-${String(number).padStart(3, "0")}`;
}

export function expectedIds(): string[] {
  const ids = (section: "gen" | StateCode, count: number) =>
    Array.from({ length: count }, (_, i) => questionId(section, i + 1));
  return [...ids("gen", GENERAL_COUNT), ...STATE_CODES.flatMap((s) => ids(s, STATE_COUNT))];
}

function joinLines(id: string, lines: string[]): string {
  const parts = lines.map((line) => line.trim());
  if (parts.slice(0, -1).some((part) => /[-/]$/.test(part))) {
    throw new Error(`${id}: a wrapped line ends with a hyphen or slash`);
  }
  const text = parts.join(" ");
  if (!EXPECTED_TEXT.test(text) || text.includes("  ") || text !== text.normalize("NFC")) {
    throw new Error(`${id}: unexpected characters or spaces in "${text}"`);
  }
  return text;
}

function parseQuestionText(id: string, number: number, lines: string[]): string {
  // Blank lines separate the question from a caption or a label line.
  const blocks = lines
    .join("\n")
    .split(/\n(?:\s*\n)+/)
    .map((block) => block.split("\n").filter((line) => line.trim() !== ""))
    .filter((block) => block.length > 0);
  const [question, ...extra] = blocks;
  if (!question) throw new Error(`${id}: no question text`);

  const expectedExtra = FOUR_IMAGES.includes(id) ? LABEL_LINE : CAPTIONS[id];
  const extraLines = extra.flat().map((line) => line.trim());
  const extraIsExpected = expectedExtra
    ? extraLines.length === 1 && expectedExtra.test(extraLines[0])
    : extraLines.length === 0;
  if (!extraIsExpected) {
    throw new Error(`${id}: unexpected lines before the answers: ${JSON.stringify(extraLines)}`);
  }

  const startsWithNumber = question[0].trim().startsWith(`${number}. `);
  if (startsWithNumber !== REPEATED_NUMBER.includes(id)) {
    throw new Error(`${id}: the repeated question number is not where it is expected`);
  }
  if (startsWithNumber) question[0] = question[0].trim().slice(`${number}. `.length);

  const text = joinLines(id, question);
  if (!/[?.…:]$/.test(text)) throw new Error(`${id}: the question has no end: "${text}"`);
  return text;
}

function parseAnswers(id: string, lines: string[]): string[] {
  const answers: string[][] = [];
  const boxes = new Set<string>();
  let column = 0;
  let previousIsBlank = false;
  for (const line of lines) {
    const match = ANSWER_LINE.exec(line);
    if (match) {
      answers.push([match[3]]);
      boxes.add(match[2]);
      column = match[1].length;
    } else if (line.trim() !== "") {
      // The next line of a wrapped answer starts right below the answer text.
      if (previousIsBlank || line.search(/\S/) !== column) {
        throw new Error(`${id}: unexpected line after the answers: "${line.trim()}"`);
      }
      answers[answers.length - 1].push(line);
    }
    previousIsBlank = line.trim() === "";
  }

  const texts = answers.map((answer) => joinLines(id, answer));
  if (texts.length !== 4) throw new Error(`${id}: ${texts.length} answers instead of 4`);
  if (new Set(texts).size !== 4) throw new Error(`${id}: two answers are the same`);
  if (boxes.size !== 1) throw new Error(`${id}: different checkbox characters`);
  if (FOUR_IMAGES.includes(id) && texts.join() !== "Bild 1,Bild 2,Bild 3,Bild 4") {
    throw new Error(`${id}: the answers are not "Bild 1" to "Bild 4"`);
  }
  return texts;
}

function parseQuestion(section: "gen" | StateCode, number: number, lines: string[]) {
  const id = questionId(section, number);
  const firstAnswer = lines.findIndex((line) => ANSWER_LINE.test(line));
  if (firstAnswer === -1) throw new Error(`${id}: no answers`);

  const question: CatalogQuestion = {
    id,
    scope: section === "gen" ? "general" : "state",
    ...(section === "gen" ? {} : { state: section }),
    number,
    text: { de: parseQuestionText(id, number, lines.slice(0, firstAnswer)) },
    answers: parseAnswers(id, lines.slice(firstAnswer)).map((de) => ({ de })),
    translationStatus: "none",
  };
  return question;
}

export function parseCatalog(text: string): CatalogQuestion[] {
  const pages = text.split("\f");
  if (pages.pop()?.trim() !== "") throw new Error("The text does not end with a page break");

  const questions: CatalogQuestion[] = [];
  let section: "gen" | StateCode | undefined;

  // Page 1 is the title page. Every question is complete on one page.
  pages.slice(1).forEach((page, index) => {
    const lines = page.trimEnd().split("\n");
    const footer = `Seite ${index + 2} von ${pages.length}`;
    if (lines.pop()?.trim() !== footer) throw new Error(`"${footer}" is missing`);

    let number: number | undefined;
    let questionLines: string[] = [];
    const finishQuestion = () => {
      if (number === undefined) return;
      if (!section) throw new Error("A question comes before the first heading");
      questions.push(parseQuestion(section, number, questionLines));
      number = undefined;
      questionLines = [];
    };

    for (const line of lines) {
      const trimmed = line.trim();
      const start = /^Aufgabe (\d+)$/.exec(trimmed);
      const state = /^Fragen für das Bundesland (.+)$/.exec(trimmed);
      if (start) {
        finishQuestion();
        number = Number(start[1]);
      } else if (state) {
        finishQuestion();
        section = STATE_CODES.find((code) => STATE_NAMES[code] === state[1]);
        if (!section) throw new Error(`Unknown state "${state[1]}"`);
      } else if (trimmed === "Allgemeine Fragen") {
        finishQuestion();
        section = "gen";
      } else if (trimmed === "Teil I" || trimmed === "Teil II") {
        finishQuestion();
      } else if (number !== undefined) {
        questionLines.push(line);
      } else if (trimmed !== "") {
        throw new Error(`Page ${index + 2}: unexpected line "${trimmed}"`);
      }
    }
    finishQuestion();
  });

  const expected = expectedIds();
  const wrong = expected.findIndex((id, i) => questions[i]?.id !== id);
  if (wrong !== -1) {
    throw new Error(`Expected ${expected[wrong]}, found ${questions[wrong]?.id ?? "nothing"}`);
  }
  if (questions.length !== expected.length) {
    throw new Error(`${questions.length} questions instead of ${expected.length}`);
  }
  return questions;
}
