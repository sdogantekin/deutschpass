import { expect, test } from "vitest";
import { validateTexts } from "../../scripts/validate-texts.ts";

const both = { tr: "a", en: "b" };
const text = () => ({
  slug: "bus",
  kind: "read",
  order: 1,
  status: "draft",
  title: { de: "Der Bus", ...both },
  situation: both,
  paragraphs: [{ de: "Der Bus kommt um zehn Uhr.", ...both }],
  questions: [
    {
      id: "bus-1",
      kind: "choice",
      de: "Wann kommt er?",
      answer: "Um zehn",
      distractors: ["Um neun", "Um elf"],
      proof: ["um zehn Uhr"],
      explanation: both,
    },
    {
      id: "bus-2",
      kind: "trueFalse",
      de: "Er kommt.",
      answer: true,
      proof: ["Der Bus kommt"],
      explanation: both,
    },
  ],
  words: [
    { card: "reisen-001" },
    { de: "Bus", pos: "noun", article: "der", plural: "Busse", ...both },
  ],
});
type Text = ReturnType<typeof text>;

const problemsOf = (change: (text: Text) => unknown = () => {}) => {
  const data = text();
  change(data);
  return validateTexts([{ name: "bus.json", data }], new Set(["reisen-001"]));
};

test("a valid text has no problems", () => {
  expect(problemsOf()).toEqual([]);
});

test.each<[string, (text: Text) => unknown, string]>([
  [
    "the slug is not the file name",
    (t) => (t.slug = "zug"),
    "slug must be the file name",
  ],
  [
    "an unknown kind",
    (t) => (t.kind = "write"),
    'kind must be "read" or "listen"',
  ],
  ["an unknown status", (t) => (t.status = "done"), "status must be one of"],
  [
    "a missing translation",
    (t) => (t.paragraphs[0].tr = ""),
    "paragraph 1 (tr) is missing",
  ],
  [
    "an em dash",
    (t) => (t.situation = { tr: "a \u2014 b", en: "b" }),
    "contains an em dash",
  ],
  ["no questions", (t) => (t.questions = []), "questions must be a list"],
  [
    "a wrong id",
    (t) => (t.questions[0].id = "bus-7"),
    "question 1 has a wrong id",
  ],
  [
    "a proof that is not in the text",
    (t) => (t.questions[0].proof = ["um elf Uhr"]),
    "proof is not in the text: um elf Uhr",
  ],
  [
    "no proof",
    (t) => (t.questions[1].proof = []),
    "question 2 proof must be a list",
  ],
  [
    "the same option twice",
    (t) => (t.questions[0].distractors = ["Um zehn", "Um elf"]),
    "same option twice",
  ],
  [
    "an answer that is not true or false",
    (t) => (t.questions[1].answer = "ja"),
    "answer must be true or false",
  ],
  [
    "an unknown card",
    (t) => (t.words[0].card = "reisen-999"),
    'unknown card "reisen-999"',
  ],
  [
    "a noun without an article",
    (t) => Object.assign(t.words[1], { article: undefined }),
    "a noun needs an article",
  ],
  [
    "an unknown field",
    (t) => Object.assign(t, { level: "B1" }),
    'unknown field "level"',
  ],
  [
    "an unknown article",
    (t) => Object.assign(t.words[1], { article: "xyz" }),
    "word 2: article must be",
  ],
  [
    "a plural that is no text",
    (t) => Object.assign(t.words[1], { plural: 5 }),
    "word 2: plural is missing",
  ],
  [
    "forms of a noun",
    (t) => Object.assign(t.words[1], { forms: "a, b" }),
    "only verbs can have forms",
  ],
  [
    "no words",
    (t) => Object.assign(t, { words: undefined }),
    "words must be a list",
  ],
  [
    "words that are no list",
    (t) => Object.assign(t, { words: "Bus" }),
    "words must be a list",
  ],
  [
    "the same paragraph twice",
    (t) => t.paragraphs.push(t.paragraphs[0]),
    "the same paragraph is there twice",
  ],
])("finds %s", (_name, change, problem) => {
  expect(problemsOf(change).join("\n")).toContain(problem);
});

test("finds an order that is used twice", () => {
  const files = ["bus", "zug"].map((slug) => ({
    name: `${slug}.json`,
    data: { ...text(), slug },
  }));
  expect(validateTexts(files, new Set(["reisen-001"])).join("\n")).toContain(
    "used twice",
  );
});
