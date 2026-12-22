import { describe, expect, test } from "vitest";
import { addTranslations } from "../../scripts/translations";
import type { TranslatedQuestion } from "../../scripts/translations";
import type { Question } from "../../src/citizenship/question";

const plain: Question = {
  id: "gen-001",
  scope: "general",
  number: 1,
  text: { de: "Frage?" },
  answers: [{ de: "a" }, { de: "b" }, { de: "c" }, { de: "d" }],
  correctIndex: 2,
  translationStatus: "none",
};
const withImage: Question = { ...plain, id: "gen-002", number: 2, image: "gen-002.webp" };

const ofState: Question = {
  ...plain,
  id: "bw-001",
  scope: "state",
  state: "bw",
  topic: "Thema",
};

const both = (text: string) => ({ tr: `${text} tr`, en: `${text} en` });
const entry: TranslatedQuestion = {
  id: "gen-001",
  text: both("q"),
  answers: ["1", "2", "3", "4"].map(both),
  explanation: both("e"),
};
const imageEntry: TranslatedQuestion = { ...entry, id: "gen-002", imageAlt: both("alt") };

describe("addTranslations", () => {
  test("adds drafts and leaves the German data and other questions alone", () => {
    const [first, second] = addTranslations([plain, withImage], [imageEntry]);
    expect(first).toBe(plain);
    expect(second).toEqual({
      ...withImage,
      text: { de: "Frage?", tr: "q tr", en: "q en" },
      answers: ["a", "b", "c", "d"].map((de, i) => ({ de, ...both(`${i + 1}`) })),
      explanation: both("e"),
      imageAlt: both("alt"),
      translationStatus: "draft",
    });
    expect(Object.keys(second).slice(-4)).toEqual([
      "explanation",
      "image",
      "imageAlt",
      "translationStatus",
    ]);
  });

  test("keeps the state and the topic", () => {
    const [translated] = addTranslations([ofState], [{ ...entry, id: "bw-001" }]);
    expect(translated).toMatchObject({ scope: "state", state: "bw", topic: "Thema" });
  });

  test("stops if a field would be lost", () => {
    const question = { ...plain, note: "x" };
    expect(() => addTranslations([question], [entry])).toThrow("gen-001: would lose note");
  });

  test("stops at drafts and names them, unless they should be replaced", () => {
    const once = addTranslations([plain, withImage], [imageEntry, entry]);
    expect(() => addTranslations(once, [imageEntry, entry])).toThrow(
      "Already translated: gen-001, gen-002",
    );
    expect(JSON.stringify(addTranslations(once, [entry, imageEntry], true))).toBe(JSON.stringify(once));
    const [changed] = addTranslations(once, [{ ...entry, explanation: both("new") }], true);
    expect(changed.explanation).toEqual(both("new"));
  });

  test("stops at reviewed content, also when replacing", () => {
    const reviewed: Question = { ...plain, translationStatus: "reviewed" };
    expect(() => addTranslations([reviewed], [entry], true)).toThrow("gen-001: already reviewed");
  });

  test.each<[string, object[], string]>([
    ["an unknown id", [{ ...entry, id: "gen-999" }], 'Unknown id "gen-999"'],
    ["an id used twice", [entry, entry], "same id twice"],
    ["a missing part", [{ ...entry, explanation: undefined }], "explanation: tr, en missing"],
    ["a missing language", [{ ...entry, text: { tr: "x" } }], "text: en missing"],
    ["an empty text", [{ ...entry, text: { tr: "x", en: " " } }], "text: empty"],
    ["a text that is a number", [{ ...entry, text: { tr: "x", en: 1 } }], "text: empty"],
    ["answers that are not a list", [{ ...entry, answers: { length: 4 } }], "expected 4 answers"],
    ["three answers", [{ ...entry, answers: entry.answers.slice(1) }], "expected 4 answers"],
    ["German text", [{ ...entry, text: { ...both("q"), de: "x" } }], "unknown field de"],
    ["another correct answer", [{ ...entry, correctIndex: 1 }], "unknown field correctIndex"],
    ["an image question without imageAlt", [{ ...entry, id: "gen-002" }], "imageAlt missing"],
    ["imageAlt without an image", [{ ...imageEntry, id: "gen-001" }], "unknown field imageAlt"],
  ])("stops at %s", (_name, batch, message) => {
    expect(() => addTranslations([plain, withImage], batch as TranslatedQuestion[])).toThrow(message);
  });
});
