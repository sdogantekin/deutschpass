import { describe, expect, test } from "vitest";
import { expectedIds, IMAGE_QUESTION_IDS, parseCatalog } from "../../scripts/parse-catalog.ts";

const BOX = "\uf0a3";
const STATES = [
  ...["Baden-Württemberg", "Bayern", "Berlin", "Brandenburg", "Bremen", "Hamburg", "Hessen"],
  ...["Mecklenburg-Vorpommern", "Niedersachsen", "Nordrhein-Westfalen", "Rheinland-Pfalz"],
  ...["Saarland", "Sachsen", "Sachsen-Anhalt", "Schleswig-Holstein", "Thüringen"],
];
const LABELS = "   Bild 1      Bild 2      Bild 3      Bild 4";

// The lines after "Aufgabe n" in the layout of the PDF. All text is invented.
function invented(id: string): string[] {
  const answers = (texts: string[]) => texts.map((text) => `      ${BOX}     ${text}`);
  if (["gen-021", "gen-209", "gen-226"].includes(id) || /^(?!gen).*-001$/.test(id)) {
    return ["Welches Bild ist blau?", "", LABELS, "", ...answers(["Bild 1", "Bild 2", "Bild 3", "Bild 4"])];
  }
  const caption = ["gen-055", "gen-070", "gen-181", "gen-216", "gen-235"].includes(id)
    ? ["", "© Erika Beispiel", ""]
    : id === "gen-130"
      ? ["", "In Anlehnung an ein Muster", ""]
      : [""];
  const number = ["gen-184", "gen-206"].includes(id) ? `${id.slice(-3)}.   ` : "";
  return [`${number}Wie heißt Ding ${id}?`, ...caption, ...answers(["Äpfel", "Birnen", "Kirschen", "Nüsse"])];
}

// Builds the whole text with one question per page. `changes` replaces the lines of single questions.
function catalogText(changes: Record<string, string[]> = {}): string {
  const total = expectedIds().length + 1;
  const pages = expectedIds().map((id, i) => {
    const heading =
      id === "gen-001"
        ? ["   Teil I", "", "   Allgemeine Fragen"]
        : id.endsWith("-001")
          ? ["   Teil II", "", `   Fragen für das Bundesland ${STATES[(i - 300) / 10]}`]
          : [];
    const lines = changes[id] ?? invented(id);
    return [...heading, `Aufgabe ${Number(id.slice(-3))}`, "", ...lines, "", `   Seite ${i + 2} von ${total}`, ""];
  });
  return [["Titelseite"], ...pages].map((lines) => `${lines.join("\n")}\f`).join("");
}

const parseOne = (id: string, lines: string[]) =>
  parseCatalog(catalogText({ [id]: lines })).find((question) => question.id === id)!;

const ANSWERS = ["eins", "zwei", "drei", "vier"].map((text) => `      ${BOX}     ${text}`);

describe("parseCatalog", () => {
  test("reads all questions in order", () => {
    const questions = parseCatalog(catalogText());
    expect(questions).toHaveLength(460);
    expect(questions[1]).toEqual({
      id: "gen-002",
      scope: "general",
      number: 2,
      text: { de: "Wie heißt Ding gen-002?" },
      answers: [{ de: "Äpfel" }, { de: "Birnen" }, { de: "Kirschen" }, { de: "Nüsse" }],
      translationStatus: "none",
    });
    expect(questions[459]).toMatchObject({ id: "th-010", scope: "state", state: "th", number: 10 });
  });

  test("joins wrapped lines of questions and answers", () => {
    const question = parseOne("gen-002", [
      "Eine lange Frage geht hier",
      'weiter: "ja" oder ...',
      `      ${BOX}     Eine Antwort geht`,
      "            auch weiter.",
      ...ANSWERS.slice(1),
    ]);
    expect(question.text.de).toBe('Eine lange Frage geht hier weiter: "ja" oder ...');
    expect(question.answers[0].de).toBe("Eine Antwort geht auch weiter.");
  });

  test("accepts the second checkbox character and blank lines between answers", () => {
    const lines = ANSWERS.flatMap((line) => [line.replace(BOX, "□"), ""]);
    expect(parseOne("gen-002", ["Was?", "", ...lines]).answers).toHaveLength(4);
  });

  test("removes the repeated number, captions, and image labels", () => {
    const questions = parseCatalog(catalogText());
    const textOf = (id: string) => questions.find((question) => question.id === id)?.text.de;
    expect(textOf("gen-184")).toBe("Wie heißt Ding gen-184?");
    expect(textOf("gen-055")).toBe("Wie heißt Ding gen-055?");
    expect(textOf("bw-001")).toBe("Welches Bild ist blau?");
  });

  test.each([
    ["an extra line before the answers", ["Was?", "", "Noch ein Text", "", ...ANSWERS], /unexpected lines/],
    ["a repeated number that is not listed", ["2. Was?", "", ...ANSWERS], /repeated question number/],
    ["a missing question text", ANSWERS, /no question text/],
    ["a question without an end", ["Was", "", ...ANSWERS], /no end/],
    ["three answers", ["Was?", "", ...ANSWERS.slice(1)], /3 answers/],
    ["equal answers", ["Was?", "", ...ANSWERS.slice(1), ANSWERS[1]], /the same/],
    ["mixed checkboxes", ["Was?", ...ANSWERS.slice(1), ANSWERS[0].replace(BOX, "□")], /checkbox/],
    ["text after the answers", ["Was?", "", ...ANSWERS, "", "            Rest"], /unexpected line/],
    ["a wrong column", ["Was?", "", ...ANSWERS, "Rest"], /unexpected line/],
    ["a hyphen at the end of a line", ["Was ist ein Bei-", "spiel?", "", ...ANSWERS], /hyphen/],
    ["two spaces inside a line", ["Was  ist das?", "", ...ANSWERS], /unexpected characters or spaces/],
    ["an unknown character", ["Was\u00ad?", "", ...ANSWERS], /unexpected characters/],
  ])("stops at %s", (_, lines, message) => {
    expect(() => parseOne("gen-002", lines)).toThrow(message);
  });

  test("stops when a listed exception is not there", () => {
    expect(() => parseOne("gen-184", ["Was?", "", ...ANSWERS])).toThrow(/repeated question number/);
    expect(() => parseOne("gen-055", ["Was?", "", ...ANSWERS])).toThrow(/unexpected lines/);
  });

  test("stops at a second line after a listed caption", () => {
    const lines = ["Was?", "", "© Erika Beispiel", "Noch ein Text", "", ...ANSWERS];
    expect(() => parseOne("gen-055", lines)).toThrow(/unexpected lines/);
  });

  test("stops at a question with four images and other answers", () => {
    expect(() => parseOne("gen-021", ["Was?", "", LABELS, "", ...ANSWERS])).toThrow(/"Bild 1"/);
  });

  test("stops at text before the first question of a page", () => {
    const text = catalogText().replace("Aufgabe 7\n", "Noch ein Text\nAufgabe 7\n");
    expect(() => parseCatalog(text)).toThrow(/unexpected line "Noch ein Text"/);
  });

  test("stops at a missing question, page number, or state", () => {
    const text = catalogText();
    expect(() => parseCatalog(text.replace("Aufgabe 7\n", "Aufgabe 8\n"))).toThrow("Expected gen-007");
    expect(() => parseCatalog(text.replace("Seite 9 von", "Seite 10 von"))).toThrow(/is missing/);
    expect(() => parseCatalog(text.replace("Bundesland Bayern", "Bundesland Bern"))).toThrow("Bern");
  });
});

describe("IMAGE_QUESTION_IDS", () => {
  test("lists 43 existing questions in order", () => {
    expect(IMAGE_QUESTION_IDS).toHaveLength(43);
    expect(expectedIds().filter((id) => IMAGE_QUESTION_IDS.includes(id))).toEqual(IMAGE_QUESTION_IDS);
  });
});
