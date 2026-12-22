import { describe, expect, test } from "vitest";
import { compareQuestions, fingerprint, parseOrdinance } from "../../scripts/ordinance.ts";
import { expectedIds } from "../../scripts/parse-catalog.ts";

// Builds the ordinance page with invented text. `changes` replaces the content of single questions.
function ordinanceHtml(changes: Record<string, string> = {}): string {
  const box = '<dl><dt><span class="Formel">&#9633;</span></dt><dd><div>';
  const questions = expectedIds().map((id) => {
    const number = id === "bb-003" ? 2 : Number(id.slice(-3));
    const answers = ["&#196;pfel", "Birnen", "Kirschen", "N&#252;sse"];
    const content =
      changes[id] ?? `Frage ${id}?${answers.map((a) => `${box}${a}</div></dd></dl>`).join("")}`;
    const heading =
      number === 1 && id !== "gen-001"
        ? '<div style="x">Teil II</div><div>Fragen f&#252;r das Bundesland X</div>'
        : "";
    return `${heading}<dl><dt>${number}.</dt><dd><div>${content}</div></dd></dl><br />`;
  });
  return `<p>Kopf</p><div style="x">Allgemeine Fragen</div>${questions.join("")}<div id="fusszeile"></div>`;
}

describe("parseOrdinance", () => {
  test("reads the questions, including the wrongly numbered one", () => {
    const questions = parseOrdinance(ordinanceHtml());
    expect(questions).toHaveLength(460);
    expect(questions.find((question) => question.id === "bb-003")).toEqual({
      id: "bb-003",
      texts: ["Frage bb-003?", "Äpfel", "Birnen", "Kirschen", "Nüsse"],
      hasImage: false,
    });
  });

  test("reads the table layout with images", () => {
    const row = (text: string) =>
      `<tr><td><span class="Formel">&#9744;</span></td><td>${text}</td></tr>`;
    const table = `Was <span style="u">nicht</span>?<table><tr><td><span class="Formel">&#9312;</span></td><td><img src="a.jpg" /></td></tr>${[1, 2, 3, 4].map((n) => row(String(n))).join("")}</table>`;
    expect(parseOrdinance(ordinanceHtml({ "gen-002": table }))[1]).toEqual({
      id: "gen-002",
      texts: ["Was nicht?", "1", "2", "3", "4"],
      hasImage: true,
    });
  });

  test("stops at a missing answer or a wrong number", () => {
    expect(() => parseOrdinance(ordinanceHtml({ "gen-002": "Frage?" }))).toThrow("gen-002");
    const html = ordinanceHtml().replace("<dt>7.</dt>", "<dt>8.</dt>");
    expect(() => parseOrdinance(html)).toThrow("gen-007");
  });

  test("stops at an unknown HTML entity", () => {
    const html = ordinanceHtml().replace("Birnen", "Birnen &euro;");
    expect(() => parseOrdinance(html)).toThrow("Unknown HTML entity");
  });
});

describe("compareQuestions", () => {
  const base = [
    { id: "a", texts: ["Was?", "eins", "zwei", "drei", "vier"] },
    { id: "b", texts: ["Wer?", "Anna", "Ben", "Cem", "Dora"] },
  ];
  const withText = (text: string) => [
    base[0],
    { id: "b", texts: ["Wer?", "Anna", text, "Cem", "Dora"] },
  ];
  const explained = { b: fingerprint(withText("Bernd")[1].texts, base[1].texts) };

  test("accepts equal texts and explained differences", () => {
    expect(compareQuestions(base, base, {})).toEqual([]);
    expect(compareQuestions(withText("Bernd"), base, explained)).toEqual([]);
  });

  test("finds a single changed letter", () => {
    const problems = compareQuestions(withText("Bem"), base, {});
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(/^b: unexplained difference[\s\S]*Bem[\s\S]*Ben/);
  });

  test("finds a changed letter in a question that has an explained difference", () => {
    expect(compareQuestions(withText("Bernt"), base, explained)[0]).toMatch(/not the explained/);
  });

  test("finds outdated entries, unknown ids, and missing questions", () => {
    expect(compareQuestions(base, base, explained)).toHaveLength(1);
    expect(compareQuestions(base, base, { c: "x" })).toEqual(["c: unknown id"]);
    expect(compareQuestions(base.slice(1), base, {})).toHaveLength(1);
  });
});
