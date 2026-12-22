// Reads the pages of the BAMF online test centre and takes the correct answers from them.
import type { Question, StateCode } from "../src/citizenship/question.ts";
import { fingerprint } from "./ordinance.ts";
import type { CatalogQuestion } from "./parse-catalog.ts";

export const TEST_CENTRE_FOLDER = ".sources/raw/test-centre";

// The test centre shows the 300 general questions and then the 10 questions of one state.
export function pageNumber(id: string): number {
  const number = Number(id.slice(-3));
  return id.startsWith("gen-") ? number : 300 + number;
}

// Every page has the site's list of all 310 questions with their internal keys. Entry 301 is the first
// question of the chosen state, so its key shows which state a page belongs to. Each key was checked
// against the image of that question, which names the state.
export const STATE_KEYS: Record<StateCode, string> = {
  bw: "17373",
  by: "17371",
  be: "17370",
  bb: "17369",
  hb: "17368",
  hh: "17367",
  he: "17353",
  mv: "17352",
  ni: "17351",
  nw: "17349",
  rp: "17348",
  sl: "17347",
  sn: "17350",
  st: "17346",
  sh: "17329",
  th: "17372",
};

// The key of a question in the list of a page.
export function listKey(html: string, number: number): string | undefined {
  return new RegExp(`<option value="(\\d+)"[^>]*>${number}</option>`).exec(html)?.[1];
}

export function decodeEntities(html: string): string {
  const named: Record<string, string> = { amp: "&", quot: '"', lt: "<", gt: ">", nbsp: " " };
  return html
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&(\w+);/g, (entity, name) => {
      if (!named[name]) throw new Error(`Unknown HTML entity ${entity}`);
      return named[name];
    });
}

const plainText = (html: string) =>
  decodeEntities(html.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();

export type TestCentrePage = {
  number: number;
  stateKey?: string; // key of the first state question, see STATE_KEYS
  question: string; // empty if the question text is an image
  answers: string[];
  correct: string; // the text of the answer that is marked correct
};

export function parsePage(html: string): TestCentrePage {
  const numbers = [...html.matchAll(/>Aufgabe (\d+) von 310</g)];
  const questions = [...html.matchAll(/<span id="P30_AUFGABENSTELLUNG\w*"[^>]*>(.*?)<\/span>/gs)];
  if (numbers.length !== 1 || questions.length === 0) throw new Error("Not a question page");
  const questionHtml = questions.map((match) => match[1]).join(" ");
  const questionKey = /F514_PAG_BILD:,(\d+)"/.exec(questionHtml)?.[1];
  const question = plainText(questionHtml);
  if (!questionKey && !question) throw new Error("The page has no question");
  const number = Number(numbers[0][1]);
  if (questionKey && questionKey !== listKey(html, number)) {
    throw new Error(`The image is not the one of question ${number}`);
  }

  // Each answer has a hidden mark, a radio button, and the text.
  const marks = [...html.matchAll(/<span id="\d"[^>]*>(richtige|falsche) Antwort =><\/span>/g)];
  const texts = [...html.matchAll(/<td headers="ANTWORT"[^>]*>(.*?)<\/td>/gs)].map((match) =>
    plainText(match[1]),
  );
  if (marks.length !== 4 || texts.length !== 4 || new Set(texts).size !== 4 || texts.includes("")) {
    throw new Error("The page does not have 4 different answers");
  }
  // Mark and text have to alternate, so that no mark can belong to another answer.
  const order = [...html.matchAll(/(?:richtige|falsche) Antwort =>|headers="ANTWORT"/g)];
  if (order.some((match, i) => match[0].startsWith("headers") !== (i % 2 === 1))) {
    throw new Error("The marks and answers are not in the expected order");
  }
  const correct = texts.filter((_, i) => marks[i][1] === "richtige");
  if (correct.length !== 1) throw new Error(`${correct.length} answers are marked correct`);
  return { number, stateKey: listKey(html, 301), question, answers: texts, correct: correct[0] };
}

// Throws if the page is for another question or another state.
export function checkPage(id: string, page: TestCentrePage) {
  if (page.number !== pageNumber(id)) throw new Error(`${id}: the page is for ${page.number}`);
  if (!id.startsWith("gen-") && page.stateKey !== STATE_KEYS[id.slice(0, 2) as StateCode]) {
    throw new Error(`${id}: the page is for another state (key ${page.stateKey})`);
  }
}

// The words in alphabetical order. The test centre calls image answers "1" to "4".
const wordsOf = (text: string): string[] =>
  Array.from(text.replace(/^Bild (\d)$/, "$1").toLowerCase().matchAll(/[\p{L}\d]+/gu), String).sort();

// Returns the PDF position of each test centre answer. The text decides, never the position.
function matchAnswers(id: string, ours: string[], theirs: string[]): number[] {
  const rules = [
    (our: string, their: string) => our === their,
    (our: string, their: string) => wordsOf(our).join() === wordsOf(their).join(),
    // The PDF often names both genders where the test centre has only one.
    (our: string, their: string) => wordsOf(their).every((word) => wordsOf(our).includes(word)),
    // A last answer with other words can only belong to the one that is left.
    () => true,
  ];
  const result: number[] = [-1, -1, -1, -1];
  for (const rule of rules) {
    const left = [0, 1, 2, 3].filter((i) => !result.includes(i));
    const found = theirs.map((their, i) =>
      result[i] === -1 ? left.filter((our) => rule(ours[our], their)) : [],
    );
    // An answer that fits two others stays open here, and the last rule then stops at it.
    if (new Set(found.flat()).size !== found.flat().length) {
      throw new Error(`${id}: the answers do not match one to one`);
    }
    found.forEach((list, i) => {
      if (list.length === 1) result[i] = list[0];
    });
  }
  return result;
}

// Finds the position of the correct answer in the PDF by its text, never by its position in the
// test centre. Throws if the texts differ and the exact difference is not in `explained`.
export function addCorrectIndex(
  catalogQuestion: CatalogQuestion,
  page: TestCentrePage,
  explained: Record<string, string>,
): Question {
  const { id, text, answers, translationStatus, ...rest } = catalogQuestion;
  checkPage(id, page);

  const ours = answers.map((answer) => answer.de);
  // Most pages show the question text only as an image, so it cannot be compared.
  const ourTexts = page.question ? [text.de, ...ours] : ours;
  const theirTexts = page.question ? [page.question, ...page.answers] : page.answers;
  const isEqual = JSON.stringify(ourTexts) === JSON.stringify(theirTexts);
  if (isEqual && explained[id]) throw new Error(`${id}: listed as different, but it is equal`);
  if (!isEqual && explained[id] !== fingerprint(ourTexts, theirTexts)) {
    throw new Error(
      `${id}: unexplained difference (fingerprint ${fingerprint(ourTexts, theirTexts)})\n` +
        `  PDF:         ${ourTexts.join(" | ")}\n  test centre: ${theirTexts.join(" | ")}`,
    );
  }

  const correctIndex = matchAnswers(id, ours, page.answers)[page.answers.indexOf(page.correct)];
  return { id, ...rest, text, answers, correctIndex, translationStatus };
}
