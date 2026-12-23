import { describe, expect, test } from "vitest";
import { fingerprint } from "../../scripts/ordinance.ts";
import type { CatalogQuestion } from "../../scripts/parse-catalog.ts";
import { addCorrectIndex, pageNumber, parsePage, STATE_KEYS } from "../../scripts/test-centre.ts";

const IMAGE = '<img src="f?p=1:::F514_PAG_THUMBNAIL,F514_PAG_BILD:,123" >';

// A page like in the test centre, with invented text. `correct` is the position of the right answer.
function pageHtml(
  answers: string[],
  correct = 0,
  question = IMAGE,
  number = 2,
  stateKey = "999",
): string {
  const rows = answers.map(
    (answer, i) => `<tr><td headers="RICHTIGE_ANTWORT"><span id="${i + 1}" style="x">${
      i === correct ? "richtige" : "falsche"
    } Antwort =></span></td><td headers="CHECKBOX"><input type="radio" /></td>
      <td headers="ANTWORT" class="t3data">${answer}</td></tr>`,
  );
  return `<td>Aufgabe ${number} von 310</td><span id="P30_AUFGABENSTELLUNG_BILD">${question}</span>
    <table>${rows.join("")}</table>
    <select><option value="123" selected="selected" >${number}</option>
    <option value="${stateKey}">301</option></select>`;
}

const question = (answers: string[], text = "Was ist rot?"): CatalogQuestion => ({
  id: "gen-002",
  scope: "general",
  number: 2,
  text: { de: text },
  answers: answers.map((de) => ({ de })),
  translationStatus: "none",
});

const FRUITS = ["Apfel", "Birne", "Kirsche", "Nuss"];

test("pageNumber counts the state questions after the general ones", () => {
  expect(pageNumber("gen-300")).toBe(300);
  expect(pageNumber("th-010")).toBe(310);
});

describe("parsePage", () => {
  test("reads the answers and the correct one", () => {
    expect(parsePage(pageHtml(["&#xC4;pfel &amp; Birnen", "b", "c", "d"], 2))).toEqual({
      number: 2,
      stateKey: "999",
      question: "",
      answers: ["Äpfel & Birnen", "b", "c", "d"],
      correct: "c",
    });
  });

  test("reads a question that is shown as text", () => {
    const page = parsePage(pageHtml(FRUITS, 0, "Was ist <b>rot</b>?"));
    expect(page).toMatchObject({ question: "Was ist rot?" });
  });

  test.each([
    ["another page", "<p>Fehler</p>", /Not a question page/],
    ["two page numbers", `${pageHtml(FRUITS)}<td>Aufgabe 3 von 310</td>`, /Not a question page/],
    ["the image of another question", pageHtml(FRUITS).replace('"123" sel', '"124" sel'), /image/],
    ["five marks", `${pageHtml(FRUITS)}<span id="5">falsche Antwort =></span>`, /4 different answers/],
    ["an empty answer", pageHtml(["", "a", "b", "c"]), /4 different answers/],
    ["no question", pageHtml(FRUITS, 0, ""), /no question/],
    ["no correct answer", pageHtml(FRUITS, 9), /0 answers are marked/],
    ["two correct answers", pageHtml(FRUITS).replace("falsche", "richtige"), /2 answers are marked/],
    ["three answers", pageHtml(FRUITS.slice(1)), /4 different answers/],
    ["equal answers", pageHtml(["a", "a", "b", "c"]), /4 different answers/],
    ["an unknown entity", pageHtml(["&foo;", "a", "b", "c"]), /Unknown HTML entity/],
  ])("stops at %s", (_, html, message) => {
    expect(() => parsePage(html)).toThrow(message);
  });

  test("stops when a mark stands behind its answer", () => {
    const cell = '<td headers="ANTWORT">x</td>';
    const html = pageHtml(["a", "b", "c"]).replace("<table>", `<table>${cell}`);
    const mark = '<span id="4">falsche Antwort =></span>';
    expect(() => parsePage(html.replace("</table>", `${mark}</table>`))).toThrow(/expected order/);
  });
});

describe("addCorrectIndex", () => {
  const merge = (ours: string[], theirs: string[], correct: number, explained = {}) =>
    addCorrectIndex(question(ours), parsePage(pageHtml(theirs, correct)), explained).correctIndex;
  const explain = (ours: string[], theirs: string[]) => ({ "gen-002": fingerprint(ours, theirs) });

  test("keeps the question and adds the index", () => {
    expect(addCorrectIndex(question(FRUITS), parsePage(pageHtml(FRUITS, 1)), {})).toEqual({
      ...question(FRUITS),
      correctIndex: 1,
    });
  });

  test("uses the text and not the position when the order is different", () => {
    const reversed = [...FRUITS].reverse();
    expect(merge(FRUITS, reversed, 0, explain(FRUITS, reversed))).toBe(3);
  });

  test("matches other word order, image labels, and one answer with other words", () => {
    const ours = ["Bild 1", "Lehrerin/Lehrer", "grün.", "alt"];
    const theirs = ["neu", "Lehrer / Lehrerin", "grün", "1"];
    const explained = explain(ours, theirs);
    expect([0, 1, 2, 3].map((correct) => merge(ours, theirs, correct, explained))).toEqual([3, 1, 2, 0]);
  });

  test("matches equal texts first when all answers have the same words", () => {
    const answers = ["1=a, 2=b", "1=b, 2=a", "2=a, 1=b", "2=b, 1=a"];
    expect(merge(answers, answers, 2)).toBe(2);
  });

  test("matches two answers that name only one gender", () => {
    const ours = ["Das sind Lehrerinnen und Lehrer.", "Das sind Malerinnen und Maler.", "x", "y"];
    const theirs = ["Das sind Maler.", "Das sind Lehrer.", "x", "y"];
    expect(merge(ours, theirs, 0, explain(ours, theirs))).toBe(1);
  });

  test("stops at a difference that is not listed", () => {
    expect(() => merge(FRUITS, ["Apfel", "Birne", "Kirsche", "Nuß"], 0)).toThrow(/unexplained/);
  });

  test("stops at an outdated entry", () => {
    expect(() => merge(FRUITS, FRUITS, 0, { "gen-002": "x" })).toThrow(/it is equal/);
  });

  test("stops when two answers do not match, even if the difference is listed", () => {
    const theirs = ["Apfel", "Birne", "Haus", "Baum"];
    expect(() => merge(FRUITS, theirs, 0, explain(FRUITS, theirs))).toThrow(/do not match one to one/);
  });

  test("stops when an answer fits two answers of the PDF", () => {
    const ours = ["rot und blau", "blau und rot", "x", "y"];
    const theirs = ["blau, rot, und", "grün", "x", "y"];
    expect(() => merge(ours, theirs, 0, explain(ours, theirs))).toThrow(/one to one/);
  });

  test("stops when two answers fit the same answer of the PDF", () => {
    const ours = ["rot und blau", "grün", "x", "y"];
    const theirs = ["blau und rot", "und rot blau", "x", "y"];
    expect(() => merge(ours, theirs, 0, explain(ours, theirs))).toThrow(/one to one/);
  });

  test("stops at the page of another state", () => {
    const stateQuestion: CatalogQuestion = {
      ...question(FRUITS),
      id: "by-002",
      scope: "state",
      state: "by",
    };
    const page = (key: string) => parsePage(pageHtml(FRUITS, 1, "Was ist rot?", 302, key));
    expect(addCorrectIndex(stateQuestion, page(STATE_KEYS.by), {}).correctIndex).toBe(1);
    expect(() => addCorrectIndex(stateQuestion, page(STATE_KEYS.he), {})).toThrow(/another state/);
    expect(() => addCorrectIndex(stateQuestion, page("999"), {})).toThrow(/another state/);
  });

  test("stops at the page of another question", () => {
    const page = parsePage(pageHtml(FRUITS, 0, IMAGE, 3));
    expect(() => addCorrectIndex(question(FRUITS), page, {})).toThrow(/the page is for 3/);
  });

  test("compares the question text if the page has it", () => {
    const page = parsePage(pageHtml(FRUITS, 0, "Was ist blau?"));
    expect(() => addCorrectIndex(question(FRUITS), page, {})).toThrow(/unexplained/);
  });
});
