import { describe, expect, test } from "vitest";
import { validateTips } from "../../scripts/validate-tips";
import { inOrder, partsOf, tilesOf, type Exercise, type Tip } from "../../src/b1/tip";

const missing = "is missing, empty, or has spaces around it";
const text = { tr: "uydurma", en: "invented" };
const example = { de: "Das [ist] so.", ...text };
const base = { meaning: text, explanation: text };

const gap = { ...base, id: "eins-1", kind: "gap", de: "Das ___ gut.", answer: "ist", distractors: ["bin", "bist"] } as const;
const build = { ...base, id: "eins-2", kind: "build", right: ["wir | gehen, | wenn | es | geht.", "wenn | es | geht, | gehen | wir."] } as const;
const mistake = { ...base, id: "eins-3", kind: "mistake", wrong: "Das [bin] gut.", right: "Das [ist] gut." } as const;
const reply = { ...base, id: "eins-4", kind: "reply", de: "Wie geht es?", answer: "Gut.", distractors: ["Rot.", "Um acht."] } as const;

/** Invented, with all kinds of exercises. */
function createTip(slug: string, order: number): Tip {
  const exercises = [gap, build, mistake, reply, gap].map((exercise, index) => ({
    ...exercise,
    id: `${slug}-${index + 1}`,
  }));
  return {
    slug,
    group: "verbs",
    order,
    status: "draft",
    title: text,
    description: text,
    trick: { tr: "[weil]'den sonra", en: "after [weil]" },
    rules: [
      { title: text, text, examples: [example] },
      { title: text, text, table: { columns: ["", text], rows: [["ich", text]] }, examples: [example] },
    ],
    mistake: { wrong: "Das [bin] so.", right: "Das [ist] so.", why: text },
    phrases: [{ title: text, items: [{ de: "Guten Tag!", ...text }] }],
    decks: ["arbeit"],
    exercises: exercises as unknown as Exercise[],
  };
}

const validate = (name: string, data: unknown) => validateTips([{ name, data }], ["arbeit"]);

/** Problems of a valid tip, eins.json, with other fields. */
function tipProblems(changes: object): string[] {
  return validate("eins.json", { ...createTip("eins", 1), ...changes }).map((problem) =>
    problem.replace("eins.json: ", ""),
  );
}

/** Problems of a valid tip in which the first rule has other fields. */
function ruleProblems(changes: object): string[] {
  const [first, ...others] = createTip("eins", 1).rules;
  return tipProblems({ rules: [{ ...first, ...changes }, ...others] });
}

/** Problems of a valid tip in which the first exercise is another one. */
function exerciseProblems(exercise: object, changes: object = {}): string[] {
  const [, ...others] = createTip("eins", 1).exercises;
  return tipProblems({ exercises: [{ ...exercise, id: "eins-1", ...changes }, ...others] });
}

describe("valid tips", () => {
  test("no tips, and two tips", () => {
    expect(validateTips([], [])).toEqual([]);
    const files = [
      { name: "eins.json", data: createTip("eins", 1) },
      { name: "eins-zwei.json", data: createTip("eins-zwei", 2) },
    ];
    expect(validateTips(files, ["arbeit"])).toEqual([]);
  });

  test("without phrases and decks", () => {
    expect(tipProblems({ phrases: undefined, decks: undefined })).toEqual([]);
  });

  test("a gap with a hint and three distractors", () => {
    expect(exerciseProblems(gap, { hint: "sein", distractors: ["a", "b", "c"] })).toEqual([]);
  });
});

describe("1. file", () => {
  test.each([undefined, null, "text", 1, []])("%j instead of a tip", (data) => {
    expect(validate("eins.json", data)).toEqual(["eins.json: is not a tip object"]);
  });

  test("an empty object names every missing field", () => {
    const problems = validate("eins.json", {}).join("\n");
    const fields = ["slug", "group", "order", "status", "title", "description", "trick", "rules", "mistake", "exercises"];
    for (const field of fields) expect(problems).toContain(`eins.json: ${field}`);
  });

  test("unknown fields at every level", () => {
    const x = { x: 1 };
    expect(tipProblems({ x: 1 })).toEqual(['has the unknown field "x"']);
    expect(tipProblems({ title: { ...text, ...x } })).toEqual(['title has the unknown field "x"']);
    expect(ruleProblems(x)).toEqual(['rules 1 has the unknown field "x"']);
    expect(ruleProblems({ examples: [{ ...example, ...x }] })).toEqual([
      'rules 1 examples 1 has the unknown field "x"',
    ]);
    expect(ruleProblems({ table: { columns: ["a", "b"], rows: [["a", "b"]], ...x } })).toEqual([
      'rules 1 table has the unknown field "x"',
    ]);
    expect(tipProblems({ mistake: { ...createTip("eins", 1).mistake, ...x } })).toEqual([
      'mistake has the unknown field "x"',
    ]);
    expect(tipProblems({ phrases: [{ ...createTip("eins", 1).phrases![0], ...x }] })).toEqual([
      'phrases 1 has the unknown field "x"',
    ]);
    expect(exerciseProblems(reply, { hint: "x" })).toEqual(['exercises 1 has the unknown field "hint"']);
  });

  test.each(["zwei", "Eins", "", undefined])("the slug %j", (slug) => {
    expect(tipProblems({ slug })).toEqual(['slug must be "eins", like the file name']);
  });

  test.each(["Eins.json", "fünf.json", "eins--zwei.json", "eins2.json"])("the file name %s", (name) => {
    expect(validate(name, createTip("eins", 1))).toContain(
      `${name}: file name may only have a to z and single hyphens before .json`,
    );
  });

  test("a file name that is not valid does not lead to problems with the ids", () => {
    expect(validate("satz(bau.json", createTip("eins", 1))).toEqual([
      "satz(bau.json: file name may only have a to z and single hyphens before .json",
    ]);
  });

  test("the group and the status", () => {
    expect(tipProblems({ group: "verb" })).toEqual([
      "group must be one of: sentences, verbs, cases, topics, writing-speaking",
    ]);
    expect(tipProblems({ status: "done" })).toEqual(["status must be one of: draft, reviewed"]);
  });

  test.each([0, -1, 1.5, "1", null, undefined])("the order %j", (order) => {
    expect(tipProblems({ order })).toEqual(["order must be a positive whole number"]);
  });

  test("the same order twice", () => {
    const files = ["eins", "zwei"].map((slug) => ({ name: `${slug}.json`, data: createTip(slug, 1) }));
    expect(validateTips(files, ["arbeit"])).toEqual([
      "zwei.json: order is already used in eins.json",
    ]);
  });
});

describe("2. texts", () => {
  test.each(["tr", "en"])("a text without %s, empty, or with spaces around it", (language) => {
    for (const value of [undefined, null, 1, "", " x", "x "]) {
      expect(tipProblems({ trick: { ...text, [language]: value } })).toEqual([
        `trick (${language}) ${missing}`,
      ]);
    }
  });

  test("an em dash, and a text that is not in the form NFC", () => {
    expect(ruleProblems({ text: { ...text, tr: "a \u2014 b" } })).toEqual([
      "rules 1 text (tr) contains an em dash",
    ]);
    expect(ruleProblems({ examples: [{ ...example, de: "[A\u0308rzte]" }] })).toEqual([
      "rules 1 examples 1 (de) is not in the Unicode form NFC",
    ]);
  });

  const long = (length: number) => ({ tr: "x".repeat(length), en: "x" });
  test.each([
    ["title (tr)", 40, (length: number) => tipProblems({ title: long(length) })],
    ["description (tr)", 90, (length: number) => tipProblems({ description: long(length) })],
    ["trick (tr)", 160, (length: number) => tipProblems({ trick: long(length) })],
    ["rules 1 title (tr)", 40, (length: number) => ruleProblems({ title: long(length) })],
    ["rules 1 text (tr)", 220, (length: number) => ruleProblems({ text: long(length) })],
    [
      "rules 1 examples 1 (de)",
      90,
      (length: number) => ruleProblems({ examples: [{ ...text, de: `[${"x".repeat(length)}]` }] }),
    ],
    [
      "mistake why (tr)",
      200,
      (length: number) =>
        tipProblems({ mistake: { ...createTip("eins", 1).mistake, why: long(length) } }),
    ],
    [
      "exercises 1 explanation (tr)",
      200,
      (length: number) => exerciseProblems(gap, { explanation: long(length) }),
    ],
    [
      "exercises 1 meaning (tr)",
      120,
      (length: number) => exerciseProblems(gap, { meaning: long(length) }),
    ],
  ])("the length of %s, without brackets", (label, max, problemsWith) => {
    expect(problemsWith(max)).toEqual([]);
    expect(problemsWith(max + 1)).toEqual([
      `${label} has ${max + 1} characters, at most ${max} are allowed`,
    ]);
  });
});

describe("3. brackets", () => {
  test.each([
    ["a [b", "must have its brackets in pairs, not nested"],
    ["[a [b]]", "must have its brackets in pairs, not nested"],
    ["a []b", 'has the mark "[]", which is empty or has spaces at its edges'],
    ["[a ]b", 'has the mark "[a ]", which is empty or has spaces at its edges'],
    ["[an]rufen", 'has the mark "[an]", which is only a part of a word'],
  ])("%s", (marked, problem) => {
    expect(tipProblems({ trick: { ...text, en: marked } })).toEqual([`trick (en) ${problem}`]);
    expect(ruleProblems({ examples: [{ ...text, de: marked }] })).toEqual([
      `rules 1 examples 1 (de) ${problem}`,
    ]);
  });

  test("a full stop inside and after the brackets", () => {
    expect(tipProblems({ trick: { ...text, en: "It is [auf + Akk.]." } })).toEqual([
      'trick (en) shows two full stops at ".]."',
    ]);
    expect(tipProblems({ trick: { ...text, en: "It is [auf + Akk.] here." } })).toEqual([]);
  });

  test("none where they are needed", () => {
    const needed = "must have at least one word in brackets";
    expect(ruleProblems({ examples: [{ ...text, de: "Das ist so." }] })).toEqual([
      `rules 1 examples 1 (de) ${needed}`,
    ]);
    expect(tipProblems({ mistake: { wrong: "Das bin so.", right: "Das ist so.", why: text } })).toEqual([
      `mistake wrong ${needed}`,
      `mistake right ${needed}`,
    ]);
  });

  test("the same sentence twice in the mistake of the tip", () => {
    const same = { wrong: "Das [ist] so.", right: "[Das] ist so.", why: text };
    expect(tipProblems({ mistake: same })).toEqual([
      "mistake: wrong and right are the same sentence",
    ]);
  });

  test("some where they are not allowed", () => {
    const not = "must not have brackets";
    expect(tipProblems({ title: { ...text, tr: "[x]" } })).toEqual([`title (tr) ${not}`]);
    expect(tipProblems({ description: { ...text, en: "[x]" } })).toEqual([`description (en) ${not}`]);
    expect(tipProblems({ phrases: [{ title: text, items: [example] }] })).toEqual([
      `phrases 1 items 1 (de) ${not}`,
    ]);
    expect(exerciseProblems(gap, { de: "[Das] ___ gut." })).toEqual([`exercises 1 de ${not}`]);
    expect(exerciseProblems(gap, { hint: "[sein]" })).toEqual([`exercises 1 hint ${not}`]);
    expect(exerciseProblems(gap, { answer: "[ist]" })).toEqual([`exercises 1 answer ${not}`]);
    expect(exerciseProblems(reply, { distractors: ["[Rot.]", "Blau."] })).toEqual([
      `exercises 1 distractors 1 ${not}`,
    ]);
    expect(exerciseProblems(build, { right: ["[wir] | gehen | es | geht."] })).toEqual([
      `exercises 1 right 1 ${not}`,
    ]);
  });
});

describe("4. numbers", () => {
  test.each([1, 5])("%i rules", (count) => {
    const rules = Array(count).fill(createTip("eins", 1).rules[0]);
    expect(tipProblems({ rules })).toEqual([`rules: expected 2 to 4, found ${count}`]);
  });

  test.each([0, 4])("%i examples", (count) => {
    expect(ruleProblems({ examples: Array(count).fill(example) })).toEqual([
      `rules 1 examples: expected 1 to 3, found ${count}`,
    ]);
  });

  test("4 and 6 exercises", () => {
    const { exercises } = createTip("eins", 1);
    expect(tipProblems({ exercises: exercises.slice(1) })).toEqual([
      "exercises: expected 5, found 4",
    ]);
    expect(tipProblems({ exercises: [...exercises, { ...exercises[0], id: "eins-6" }] })).toEqual([
      "exercises: expected 5, found 6",
    ]);
  });

  test("empty phrases and decks", () => {
    expect(tipProblems({ phrases: [] })).toEqual(["phrases: expected at least 1, found 0"]);
    expect(tipProblems({ phrases: [{ title: text, items: [] }] })).toEqual([
      "phrases 1 items: expected at least 1, found 0",
    ]);
    expect(tipProblems({ decks: [] })).toEqual(["decks: expected at least 1, found 0"]);
  });

  test.each(["rules", "phrases", "decks", "exercises"])("text instead of the list %s", (field) => {
    expect(tipProblems({ [field]: "x" })).toEqual([`${field} must be a list`]);
  });
});

describe("5. tables", () => {
  const tableProblems = (columns: unknown, rows: unknown) => ruleProblems({ table: { columns, rows } });
  const cells = (count: number, cell = "x") => Array<string>(count).fill(cell);

  test.each([1, 6])("%i columns", (count) => {
    expect(tableProblems(cells(count), [cells(count)])).toEqual([
      `rules 1 table: expected 2 to 5 columns, found ${count}`,
    ]);
  });

  test("no rows, no lists, and a row of another length", () => {
    expect(tableProblems(["a", "b"], [])).toEqual(["rules 1 table has no rows"]);
    expect(tableProblems("a", undefined)).toEqual([
      'rules 1 table needs the lists "columns" and "rows"',
    ]);
    expect(tableProblems(["a", "b"], [["a", "b"], ["a"], "ab"])).toEqual([
      "rules 1 table row 2 must have 2 cells",
      "rules 1 table row 3 must have 2 cells",
    ]);
  });

  test.each([
    [2, 18],
    [3, 11],
    [4, 8],
    [5, 6],
  ])("with %i columns, a word has at most %i characters", (count, longest) => {
    const word = "x".repeat(longest);
    const rest = cells(count - 1);
    expect(tableProblems(cells(count), [[`${word} [${word}]`, ...rest]])).toEqual([]);
    expect(tableProblems(cells(count), [[`a ${word}x`, ...rest]])).toEqual([
      `rules 1 table row 1, cell 1: "${word}x" has more than ${longest} characters`,
    ]);
    expect(tableProblems([{ tr: "x", en: `${word}x` }, ...rest], [cells(count)])).toEqual([
      `rules 1 table columns, cell 1: "${word}x" has more than ${longest} characters`,
    ]);
  });

  test("only the title of the first column may be empty", () => {
    expect(tableProblems(["", "b"], [["a", "b"]])).toEqual([]);
    expect(tableProblems(["a", ""], [["a", "b"]])).toEqual([
      `rules 1 table columns, cell 2 ${missing}`,
    ]);
    expect(tableProblems(["a", "b"], [["", { tr: "x", en: "" }]])).toEqual([
      `rules 1 table row 1, cell 1 ${missing}`,
      `rules 1 table row 1, cell 2 (en) ${missing}`,
    ]);
  });
});

test("6. decks that do not exist, or twice", () => {
  expect(tipProblems({ decks: ["arbeit", "x"] })).toEqual(['decks 2: the deck "x" does not exist']);
  expect(tipProblems({ decks: ["arbeit", "arbeit"] })).toEqual(["decks has the same deck twice"]);
});

describe("7. exercise ids", () => {
  test.each(["eins", "eins-", "eins-0", "eins-1x", "zwei-1", undefined])("the id %j", (id) => {
    expect(exerciseProblems(gap, { id })).toEqual(['exercises 1: id must be "eins-" and a number']);
  });

  test("the same id twice", () => {
    expect(exerciseProblems(gap, { id: "eins-2" })).toEqual(["exercises has the same id twice"]);
  });
});

describe("8. gap and reply", () => {
  test.each(["Das ist gut.", "Das ___ ___.", "Das __ gut.", "Das ____ gut."])("the gap in %j", (de) => {
    expect(exerciseProblems(gap, { de })).toEqual(['exercises 1 de must have exactly one gap "___"']);
  });

  test("a gap in a reply", () => {
    expect(exerciseProblems(reply, { de: "Wie ___ es?" })).toEqual([
      "exercises 1 de must not have a gap",
    ]);
  });

  test("the number of distractors", () => {
    expect(exerciseProblems(gap, { distractors: ["a"] })).toEqual([
      "exercises 1 distractors: expected 2 to 3, found 1",
    ]);
    expect(exerciseProblems(gap, { distractors: ["a", "b", "c", "d"] })).toEqual([
      "exercises 1 distractors: expected 2 to 3, found 4",
    ]);
    expect(exerciseProblems(reply, { distractors: ["a", "b", "c"] })).toEqual([
      "exercises 1 distractors: expected 2, found 3",
    ]);
  });

  test.each([[["ist", "bin"]], [["Ist", "bin"]], [["bin", "BIN"]]])("equal options: %j", (distractors) => {
    expect(exerciseProblems(gap, { distractors })).toEqual([
      "exercises 1 has the same option twice",
    ]);
  });
});

describe("9. build", () => {
  const buildProblems = (...right: string[]) => exerciseProblems(build, { right });

  test("3 and 9 parts", () => {
    expect(buildProblems("b | c | a.")).toEqual(["exercises 1: expected 4 to 8 parts, found 3"]);
    expect(buildProblems("b | c | a | d | e | f | g | h | i.")).toEqual([
      "exercises 1: expected 4 to 8 parts, found 9",
    ]);
  });

  test.each(["b | a | c | e.", "b | a | c.", "b | a | c | d | d.", "B | a | c | d."])(
    "an order with other parts: %s",
    (order) => {
      expect(buildProblems("d | c | b | a.", order)).toEqual([
        "exercises 1 right 2 does not use exactly the parts of the first order",
      ]);
    },
  );

  test("the same order twice, also with other commas", () => {
    expect(buildProblems("d | c, | b | a.", "d | c | b | a.")).toEqual([
      "exercises 1 has the same order twice",
    ]);
  });

  test("no end mark, or different ones", () => {
    for (const end of ["a", "a,", "a?!", "a..", "a,?"]) {
      expect(buildProblems(`d | c | b | ${end}`)).toEqual([
        "exercises 1 right 1 must end with exactly one mark: . ! or ?",
      ]);
    }
    expect(buildProblems("d | c | b | a.", "c | d | b | a?")).toEqual([
      "exercises 1: all orders must end with the same mark",
    ]);
  });

  test.each(["c.", "c?", "c!", "c,,", "c?,"])("%s in the middle", (part) => {
    expect(buildProblems(`d | ${part} | b | a.`)).toEqual([
      `exercises 1 right 1: only one comma may stand at the end of "${part}"`,
    ]);
  });

  test("the length of the sentence, without the separators", () => {
    const x = "x".repeat(20);
    const order = `z | ${x} | ${x} | ${x} | ${"a".repeat(20)} | b | c.`; // 90 characters without " |"
    expect(buildProblems(order)).toEqual([]);
    expect(buildProblems(`d${order}`)).toEqual([
      "exercises 1 right 1 has 91 characters, at most 90 are allowed",
    ]);
  });

  test("small words with a capital letter", () => {
    expect(buildProblems("Wann | kannst | du, | Am Montag | kommen?")).toEqual([
      'exercises 1 right 1: "Wann" must be small, as in the middle of a sentence',
      'exercises 1 right 1: "Am" must be small, as in the middle of a sentence',
    ]);
    expect(buildProblems("Sie | können | Frau Müller | Ihr Paket | am Montag | geben.")).toEqual([]);
  });

  test("a part that is too long, and one that is empty", () => {
    expect(buildProblems(`d | c | ${"x".repeat(20)} | a.`)).toEqual([]);
    expect(buildProblems(`d | c | ${"x".repeat(21)} | a.`)).toEqual([
      `exercises 1: the part "${"x".repeat(21)}" has more than 20 characters`,
    ]);
    const problem = 'exercises 1: parts must be separated by " | " and must not be empty';
    expect(buildProblems("d | c | , | a | b.")).toEqual([problem]);
    expect(buildProblems("d | c |b | a | e.")).toEqual([problem]);
  });

  test("the offered order is a right order", () => {
    expect(buildProblems("d | c | b | a.", "a | b | c | d.")).toEqual([
      "exercises 1: the parts are offered in a right order, so there is nothing to do",
    ]);
  });

  test("no right order", () => {
    expect(buildProblems()).toEqual(["exercises 1 right: expected at least 1, found 0"]);
  });
});

describe("10. mistake", () => {
  test("the number of brackets", () => {
    expect(exerciseProblems(mistake, { wrong: "Das bin gut." })).toEqual([
      "exercises 1 wrong must have at least one word in brackets",
    ]);
    expect(exerciseProblems(mistake, { wrong: "[Das] [bin] gut." })).toEqual([
      "exercises 1 wrong must have exactly one word in brackets",
    ]);
    expect(exerciseProblems(mistake, { wrong: "Das [bin sehr] gut." })).toEqual([
      "exercises 1 wrong must have exactly one word in brackets",
    ]);
    expect(exerciseProblems(mistake, { right: "Das ist gut." })).toEqual([
      "exercises 1 right must have at least one word in brackets",
    ]);
    expect(exerciseProblems(mistake, { right: "[Das] [ist] gut." })).toEqual([]);
  });

  test("twice the same sentence", () => {
    expect(exerciseProblems(mistake, { right: "[Das] bin gut." })).toEqual([
      "exercises 1: wrong and right are the same sentence",
    ]);
  });
});

test.each(["Gap", "", undefined, "toString"])("the kind %j", (kind) => {
  expect(exerciseProblems(gap, { kind })).toEqual([
    "exercises 1: kind must be one of: gap, build, mistake, reply",
  ]);
});

test.each([undefined, null, "text", 1, []])("%j in place of parts of a tip does not throw", (value) => {
  for (const field of Object.keys(createTip("eins", 1))) {
    expect(() => tipProblems({ [field]: value })).not.toThrow();
    expect(() => tipProblems({ [field]: [value] })).not.toThrow();
  }
  for (const field of ["table", "examples", "title"]) {
    expect(() => ruleProblems({ [field]: value })).not.toThrow();
  }
  for (const exercise of [gap, build, mistake, reply]) {
    for (const field of Object.keys(exercise)) {
      expect(() => exerciseProblems(exercise, { [field]: value })).not.toThrow();
      expect(() => exerciseProblems(exercise, { [field]: [value] })).not.toThrow();
    }
  }
});

describe("helpers of the exercises", () => {
  test("parts have no commas and end marks", () => {
    expect(partsOf("wenn | es | geht, | gehen | wir zu Fuß.")).toEqual(["wenn", "es", "geht", "gehen", "wir zu Fuß"]);
  });

  test("several marks at the end of a part go too", () => {
    expect(partsOf("wie | bitte?!")).toEqual(["wie", "bitte"]);
  });

  test("tiles are in alphabetical order, ignoring capital letters", () => {
    expect(tilesOf(["heute | lerne | ich | Deutsch.", "ich | lerne | heute | Deutsch."])).toEqual([
      "Deutsch",
      "heute",
      "ich",
      "lerne",
    ]);
  });

  test("texts that differ only in capital letters always have the same order", () => {
    expect(inOrder(["sie", "Sie"])).toEqual(["Sie", "sie"]);
    expect(inOrder(["Sie", "sie"])).toEqual(["Sie", "sie"]);
  });
});
