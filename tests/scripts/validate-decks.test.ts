import { describe, expect, test } from "vitest";
import { validateDecks } from "../../scripts/validate-decks";
import { createDeck } from "../fixtures/cards";

const missing = "is missing, empty, or has spaces around it";
const verb = { pos: "verb", article: undefined, plural: undefined };

/** Problems of a valid deck, eins.json, with other fields. */
function deckProblems(changes: object): string[] {
  return validateDecks([{ name: "eins.json", data: { ...createDeck("eins", 1), ...changes } }]);
}

/** Problems of a valid deck in which the first card, eins-001, has other fields. */
function cardProblems(changes: object): string[] {
  const [first, ...others] = createDeck("eins", 1).cards;
  return deckProblems({ cards: [{ ...first, ...changes }, ...others] });
}

/** Problems of two valid decks in which the first card of the second one has other fields. */
function secondDeckProblems(cardChanges: object, deckChanges: object = {}): string[] {
  const second = createDeck("zwei", 2);
  const cards = [{ ...second.cards[0], ...cardChanges }, ...second.cards.slice(1)];
  return validateDecks([
    { name: "eins.json", data: createDeck("eins", 1) },
    { name: "zwei.json", data: { ...second, cards, ...deckChanges } },
  ]);
}

describe("valid decks", () => {
  test("no decks", () => {
    expect(validateDecks([])).toEqual([]);
  });

  test("two decks", () => {
    expect(secondDeckProblems({})).toEqual([]);
  });

  test("a deck without a description", () => {
    expect(deckProblems({ description: undefined })).toEqual([]);
  });

  test("a deck with a hyphen in its id", () => {
    const data = createDeck("eins-zwei", 1);
    expect(validateDecks([{ name: "eins-zwei.json", data }])).toEqual([]);
  });

  test.each([
    ["a noun without a plural", { plural: undefined, only: "singular" }],
    ["a noun without a singular", { article: "die", plural: undefined, only: "plural" }],
    ["a noun with a feminine form", { article: "der", feminine: "Kollegin" }],
    [
      "a noun with the same feminine form",
      { article: "der", de: "Angestellte", plural: "Angestellten", feminine: "Angestellte" },
    ],
    ["a verb without forms", verb],
    ["a verb with forms", { ...verb, forms: "ging, ist gegangen" }],
    ["a phrase that starts with an article", { ...verb, pos: "phrase", de: "die Frist verpassen" }],
    ["tags", { tags: ["x"] }],
    ["the status reviewed", { status: "reviewed" }],
    ["a gap in the ids", { id: "eins-999" }],
  ])("%s", (_, changes) => {
    expect(cardProblems(changes)).toEqual([]);
  });
});

describe("decks", () => {
  test.each([30, 50])("%i cards are valid", (count) => {
    expect(deckProblems({ cards: createDeck("eins", 1, count).cards })).toEqual([]);
  });

  test.each([0, 29, 51])("%i cards", (count) => {
    expect(deckProblems({ cards: createDeck("eins", 1, count).cards })).toEqual([
      `eins.json: expected 30 to 50 cards, found ${count}`,
    ]);
  });

  test.each(["zwei", "Eins", "", undefined, null, 1])("the id %j", (id) => {
    expect(deckProblems({ id })).toEqual(['eins.json: id must be "eins", like the file name']);
  });

  test.each(["Eins.json", "zwölf.json", "eins--zwei.json", "eins2.json", "-eins.json", ".json"])(
    "the file name %s",
    (name) => {
      const problem = "file name may only have a to z and single hyphens before .json";
      expect(validateDecks([{ name, data: createDeck("eins", 1) }])).toEqual([
        `${name}: ${problem}`,
      ]);
      expect(validateDecks([{ name, data: createDeck("Eins", 1) }])).toEqual([
        `${name}: ${problem}`,
        `${name}: id may only have a to z and single hyphens`,
      ]);
    },
  );

  test("the same deck id twice", () => {
    expect(secondDeckProblems({}, { id: "eins" })).toEqual([
      'zwei.json: id must be "zwei", like the file name',
      "zwei.json: id is already used in eins.json",
    ]);
  });

  test("the same order twice", () => {
    expect(secondDeckProblems({}, { order: 1 })).toEqual([
      "zwei.json: order is already used in eins.json",
    ]);
  });

  test.each([0, -1, 1.5, "1", null, undefined])("the order %j", (order) => {
    expect(deckProblems({ order })).toEqual(["eins.json: order must be a positive whole number"]);
  });

  test.each(["tr", "en", "de"])("the title (%s)", (language) => {
    const title = { tr: "x", en: "x", de: "x" };
    for (const text of [undefined, null, 1, "", " ", " x", "x "]) {
      expect(deckProblems({ title: { ...title, [language]: text } })).toEqual([
        `eins.json: title (${language}) ${missing}`,
      ]);
    }
    expect(deckProblems({ title: { ...title, [language]: "a \u2014 b" } })).toEqual([
      `eins.json: title (${language}) contains an em dash`,
    ]);
  });

  test.each(["tr", "en"])("the description (%s)", (language) => {
    const description = { tr: "x", en: "x" };
    for (const text of [undefined, null, 1, "", " ", " x", "x "]) {
      expect(deckProblems({ description: { ...description, [language]: text } })).toEqual([
        `eins.json: description (${language}) ${missing}`,
      ]);
    }
    expect(deckProblems({ description: { ...description, [language]: "x".repeat(90) } })).toEqual([]);
    expect(deckProblems({ description: { ...description, [language]: "x".repeat(91) } })).toEqual([
      `eins.json: description (${language}) has 91 characters, at most 90 are allowed`,
    ]);
    expect(deckProblems({ description: { ...description, [language]: "a \u2014 b" } })).toEqual([
      `eins.json: description (${language}) contains an em dash`,
    ]);
  });

  test("unknown fields", () => {
    const changes = {
      titel: "x",
      title: { tr: "x", en: "x", de: "x", fr: "x" },
      description: { tr: "x", en: "x", de: "x" },
    };
    expect(deckProblems(changes)).toEqual([
      'eins.json: has the unknown field "titel"',
      'eins.json: title has the unknown field "fr"',
      'eins.json: description has the unknown field "de"',
    ]);
  });
});

describe("cards", () => {
  test.each(["eins-1", "eins-0001", "zwei-001", "eins-001x", "x-eins-001"])("the id %j", (id) => {
    expect(cardProblems({ id })).toEqual([
      `eins.json: ${id}: id must be "eins-" and three digits`,
    ]);
  });

  test.each([undefined, null, 1, ""])("the id %j", (id) => {
    expect(cardProblems({ id })).toEqual([
      'eins.json: card at index 0: id must be "eins-" and three digits',
    ]);
  });

  test("the same id twice in one deck", () => {
    expect(cardProblems({ id: "eins-002" })).toEqual([
      "eins.json: eins-002: id is already used in eins.json: eins-002",
    ]);
  });

  test("the same id in two decks", () => {
    expect(secondDeckProblems({ id: "eins-001" })).toEqual([
      'zwei.json: eins-001: id must be "zwei-" and three digits',
      "zwei.json: eins-001: id is already used in eins.json: eins-001",
    ]);
  });

  test.each(["zwei", "", undefined, null])("the deckId %j", (deckId) => {
    expect(cardProblems({ deckId })).toEqual(['eins.json: eins-001: deckId must be "eins"']);
  });

  test.each(["de", "tr", "en", "exampleDe", "exampleMarked", "exampleTr", "exampleEn", "plural"])(
    "the text %s",
    (field) => {
      const invalid = field === "plural" ? [] : [undefined]; // a missing plural is tested below
      for (const text of [...invalid, null, 1, "", " ", " x", "x\n"]) {
        expect(cardProblems({ [field]: text })).toEqual([`eins.json: eins-001: ${field} ${missing}`]);
      }
      if (field === "exampleDe" || field === "exampleMarked") return; // tested below
      expect(cardProblems({ [field]: "a \u2014 b" })).toEqual([
        `eins.json: eins-001: ${field} contains an em dash`,
      ]);
    },
  );

  test("an em dash in the example", () => {
    expect(cardProblems({ exampleDe: "a \u2014 b", exampleMarked: "[a] \u2014 b" })).toEqual([
      "eins.json: eins-001: exampleDe contains an em dash",
      "eins.json: eins-001: exampleMarked contains an em dash",
    ]);
  });

  test("a text that is not in the form NFC", () => {
    expect(cardProblems({ plural: "Antr\u00e4ge" })).toEqual([]);
    expect(cardProblems({ plural: "Antra\u0308ge" })).toEqual([
      "eins.json: eins-001: plural is not in the Unicode form NFC",
    ]);
  });

  test("the forms of a verb", () => {
    expect(cardProblems({ ...verb, forms: "" })).toEqual([`eins.json: eins-001: forms ${missing}`]);
    expect(cardProblems({ ...verb, forms: "a \u2014 b" })).toEqual([
      "eins.json: eins-001: forms contains an em dash",
      "eins.json: eins-001: forms must be \"Präteritum, Perfekt\" with one comma",
    ]);
    expect(cardProblems({ ...verb, forms: "ging, ist gegangen" })).toEqual([]);
  });

  test.each(["ging", "ging,ist gegangen", "ging, ist gegangen, x", ", ging", "a,  b"])(
    "the forms %j",
    (forms) => {
      expect(cardProblems({ ...verb, forms })).toContain(
        'eins.json: eins-001: forms must be "Präteritum, Perfekt" with one comma',
      );
    },
  );

  test.each(["Noun", "", undefined, null])("the part of speech %j", (pos) => {
    expect(cardProblems({ pos })).toEqual([
      "eins.json: eins-001: pos must be one of: noun, verb, adj, adv, phrase, other",
    ]);
  });

  test.each(["none", "Draft", undefined, null])("the status %j", (status) => {
    expect(cardProblems({ status })).toEqual([
      "eins.json: eins-001: status must be one of: draft, reviewed",
    ]);
  });

  test.each(["x", null, [""], [1]])("the tags %j", (tags) => {
    expect(cardProblems({ tags })).toEqual([
      "eins.json: eins-001: tags must be a list of texts that are not empty and have no spaces around them",
    ]);
  });

  test("an unknown field", () => {
    expect(cardProblems({ plurall: "x" })).toEqual([
      'eins.json: eins-001: has the unknown field "plurall"',
    ]);
  });
});

describe("nouns and verbs", () => {
  test("a noun without an article", () => {
    expect(cardProblems({ article: undefined })).toEqual([
      "eins.json: eins-001: a noun needs an article",
    ]);
  });

  test.each(["Das", "den", "", null])("the article %j", (article) => {
    expect(cardProblems({ article })).toEqual([
      "eins.json: eins-001: article must be one of: der, die, das",
    ]);
  });

  test.each([{ plural: undefined }, { only: "singular" }])(
    "a noun with neither or both of plural and only: %j",
    (changes) => {
      expect(cardProblems(changes)).toEqual([
        'eins.json: eins-001: a noun needs either "plural" or "only"',
      ]);
    },
  );

  test.each(["dual", "", null])("the value %j for only", (only) => {
    expect(cardProblems({ plural: undefined, only })).toEqual([
      'eins.json: eins-001: only must be "singular" or "plural"',
    ]);
  });

  test.each(["der", "das"])("a noun that exists only in the plural, with %s", (article) => {
    expect(cardProblems({ article, plural: undefined, only: "plural" })).toEqual([
      'eins.json: eins-001: the article must be "die" when only is "plural"',
    ]);
  });

  test.each(["de", "plural"])("an article in %s", (field) => {
    for (const text of ["die Ämter", "Der Antrag"]) {
      expect(cardProblems({ [field]: text })).toEqual([
        `eins.json: eins-001: ${field} must not start with the article`,
      ]);
    }
    expect(cardProblems({ [field]: "Dienst" })).toEqual([]);
  });

  test.each(["verb", "adj", "adv", "phrase", "other"])("noun fields on the type %s", (pos) => {
    for (const [field, value] of [
      ["article", "das"],
      ["plural", "x"],
      ["only", "singular"],
      ["feminine", "x"],
    ]) {
      expect(cardProblems({ ...verb, pos, [field]: value })).toEqual([
        `eins.json: eins-001: only nouns can have the field "${field}"`,
      ]);
    }
  });

  test.each(["adj", "adv", "phrase", "other"])("forms on the type %s", (pos) => {
    expect(cardProblems({ ...verb, pos, forms: "x" })).toEqual([
      "eins.json: eins-001: only verbs can have forms",
    ]);
  });

  test("forms on a noun", () => {
    expect(cardProblems({ forms: "x" })).toEqual([
      "eins.json: eins-001: only verbs can have forms",
    ]);
  });
});

describe("feminine forms", () => {
  test.each([null, 1, "", " ", " x", "x "])("the text %j", (feminine) => {
    expect(cardProblems({ article: "der", feminine })).toEqual([
      `eins.json: eins-001: feminine ${missing}`,
    ]);
  });

  test.each([
    ["a \u2014 b", "contains an em dash"],
    ["A\u0308rztin", "is not in the Unicode form NFC"],
    ["die Kollegin", "must not start with the article"],
  ])("the text %j %s", (feminine, problem) => {
    expect(cardProblems({ article: "der", feminine })).toEqual([
      `eins.json: eins-001: feminine ${problem}`,
    ]);
  });

  test.each(["die", "das"])("on a noun with the article %s", (article) => {
    expect(cardProblems({ article, feminine: "Kollegin" })).toEqual([
      'eins.json: eins-001: only nouns with the article "der" can have the field "feminine"',
    ]);
  });

  test("with a card of its own, in one deck", () => {
    const [first, second, ...others] = createDeck("eins", 1).cards;
    const cards = [
      { ...first, article: "die", de: "Kollegin" },
      { ...second, article: "der", feminine: "Kollegin" },
      ...others,
    ];
    const problem = "is the feminine form of";
    expect(deckProblems({ cards })).toEqual([
      `eins.json: eins-001: ${problem} eins.json: eins-002`,
    ]);
    expect(deckProblems({ cards: [...cards].reverse() })).toEqual([
      `eins.json: eins-001: ${problem} eins.json: eins-002`,
    ]);
  });

  test("with a card of its own, in another deck", () => {
    const { de } = createDeck("eins", 1).cards[1];
    expect(secondDeckProblems({ article: "der", feminine: de })).toEqual([
      "eins.json: eins-002: is the feminine form of zwei.json: zwei-001",
    ]);
  });
});

describe("the word marked in the example", () => {
  const hurt = { ...verb, de: "wehtun", forms: "tat weh, hat wehgetan" };

  /** Problems of a card with this mark. The example is the text without the brackets. */
  function markProblems(exampleMarked: string, changes: object = {}): string[] {
    const exampleDe = exampleMarked.replace(/[[\]]/g, "");
    return cardProblems({ exampleDe, exampleMarked, ...changes }).map((problem) =>
      problem.replace("eins.json: eins-001: ", ""),
    );
  }

  test.each([
    ["the word itself", "Das [Amt] hat zu.", { de: "Amt", plural: "Ämter" }],
    ["the plural", "Die [Ämter] haben zu.", { de: "Amt", plural: "Ämter" }],
    ["the feminine form", "Die [Ärztin] hilft.", { article: "der", de: "Arzt", feminine: "Ärztin" }],
    ["a separated verb", "Mir [tut] der Nacken [weh].", hurt],
    ["the past form of a separable verb", "Der Fuß [tat weh].", hurt],
    ["a participle", "Das hat [wehgetan].", hurt],
    ["a verb with sich", "Er will sich [beeilen].", { ...verb, de: "sich beeilen" }],
    ["an inflected form that no field contains", "Trotz des [Amtes].", { de: "Amt" }],
    ["a word at the start of the sentence", "[Inzwischen] ist zu.", { ...verb, de: "inzwischen" }],
    ["one of two places with the word", "Amt ist [Amt].", { de: "Amt" }],
    ["a phrase with a punctuation mark", "Na dann, [gute Reise!]", { ...verb, pos: "phrase", de: "gute Reise!" }],
    ["the word also as a part of another word", "Amtlich ist das [Büro].", { de: "Büro", plural: "Amt" }],
  ])("%s is valid", (_, exampleMarked, changes) => {
    expect(markProblems(exampleMarked, changes)).toEqual([]);
  });

  test.each(["Das [Amt] hat auf.", "Das [Amt] hat zu", "das [Amt] hat zu.", "Das  [Amt] hat zu."])(
    "another text than the example: %s",
    (exampleMarked) => {
      expect(markProblems(exampleMarked, { exampleDe: "Das Amt hat zu." })).toEqual([
        "exampleMarked without the brackets must be exactly exampleDe",
      ]);
    },
  );

  test("no mark", () => {
    expect(markProblems("Das Amt hat zu.")).toEqual([
      "exampleMarked must have at least one word in brackets",
    ]);
  });

  test.each([
    "Das [Amt hat zu.",
    "Das Amt] hat zu.",
    "Das ]Amt[ hat zu.",
    "Das [[Amt]] hat zu.",
    "[Das [Amt] hat] zu.",
    "[Das [Amt] hat zu.",
    "[Das] [Amt hat zu.",
  ])("brackets that are not in pairs, or nested: %s", (exampleMarked) => {
    expect(markProblems(exampleMarked)).toEqual([
      "exampleMarked must have its brackets in pairs, not nested",
    ]);
  });

  test.each([
    ["[]", "Das []Amt hat zu."],
    ["[ ]", "Das[ ]Amt hat zu."],
    ["[ Amt]", "Das[ Amt] hat zu."],
    ["[Amt ]", "Das [Amt ]hat zu."],
  ])("the mark %j", (mark, exampleMarked) => {
    expect(markProblems(exampleMarked)).toEqual([
      `exampleMarked has the mark "${mark}", which is empty or has spaces at its edges`,
    ]);
  });

  test.each([
    ["[Tür]", "Die [Tür]en sind zu."],
    ["[tür]", "Die Haus[tür] ist zu."],
    ["[T]", "Die [T]ür ist zu."],
    ["[r]", "Die Tü[r] ist zu."],
  ])("only a part of a word: %s in %s", (mark, exampleMarked) => {
    expect(markProblems(exampleMarked)).toEqual([
      `exampleMarked has the mark "${mark}", which is only a part of a word`,
    ]);
  });

  test("every wrong mark is reported", () => {
    expect(markProblems("Die [Haus][tür] ist [zu].")).toEqual([
      'exampleMarked has the mark "[Haus]", which is only a part of a word',
      'exampleMarked has the mark "[tür]", which is only a part of a word',
    ]);
  });

  test.each([
    ['"Amt"', "Das Amt [hat] zu.", { de: "Amt" }],
    ['"Ämter"', "Die Ämter [haben] zu.", { de: "Amt", plural: "Ämter" }],
    ['"Ärztin"', "Die Ärztin [hilft].", { article: "der", de: "Arzt", feminine: "Ärztin" }],
    ['"tat weh"', "Der [Fuß] tat weh.", hurt],
    ['"wehgetan"', "Das [hat] wehgetan.", hurt],
    ['"beeilen"', "Er will [sich] beeilen.", { ...verb, de: "sich beeilen" }],
    ['"beeilt"', "Er hat [sich] beeilt.", { ...verb, forms: "beeilte sich, hat sich beeilt" }],
    ['"beeilte"', "Er beeilte [sich].", { ...verb, forms: "beeilte sich, hat sich beeilt" }],
    ['"zu Fuß"', "Sie geht zu [Fuß].", { ...verb, pos: "phrase", de: "zu Fuß" }],
    ['"inzwischen"', "Inzwischen ist [zu].", { ...verb, de: "inzwischen" }],
    ['"meiner Meinung nach"', "Meiner [Meinung] nach ja.", { ...verb, de: "meiner Meinung nach" }],
    ['"Amt" or "Ämter"', "Ein Amt, zwei Ämter, [drei].", { de: "Amt", plural: "Ämter" }],
  ])("another word is marked than %s", (forms, exampleMarked, changes) => {
    expect(markProblems(exampleMarked, changes)).toEqual([`exampleMarked must mark ${forms}`]);
  });
});

describe("the same word twice", () => {
  const { de, plural } = createDeck("eins", 1).cards[1]; // eins-002

  test("in one deck", () => {
    expect(cardProblems({ de, plural })).toEqual([
      "eins.json: eins-002: is the same word as eins.json: eins-001",
    ]);
  });

  test("in two decks, with another meaning", () => {
    expect(secondDeckProblems({ de, plural, tr: "x", en: "x" })).toEqual([
      "zwei.json: zwei-001: is the same word as eins.json: eins-002",
    ]);
  });

  test.each([
    ["article", { article: "der" }],
    ["plural", { plural: "x" }],
    ["part of speech", verb],
  ])("with another %s it is a different word", (_, changes) => {
    expect(secondDeckProblems({ de, plural, ...changes })).toEqual([]);
  });

  test("two cards that differ only in the part of speech are different words", () => {
    const [first, second, ...others] = createDeck("eins", 1).cards;
    const cards = [
      { ...first, ...verb, de: "x", pos: "adj" },
      { ...second, ...verb, de: "x", pos: "adv" },
      ...others,
    ];
    expect(deckProblems({ cards })).toEqual([]);
  });
});

test("no deck may have the id of the mixed session", () => {
  const data = createDeck("mixed", 1);
  expect(validateDecks([{ name: "mixed.json", data }])).toEqual([
    'mixed.json: id must not be "mixed", the name of the mixed session',
  ]);
});

describe("malformed data", () => {
  test.each([undefined, null, "text", 1, []])("%j instead of a deck", (data) => {
    expect(validateDecks([{ name: "eins.json", data }])).toEqual([
      "eins.json: is not a deck object",
    ]);
  });

  test.each([undefined, null, "text", 1, {}])("%j instead of the cards", (cards) => {
    expect(deckProblems({ cards })).toEqual(["eins.json: cards must be a list"]);
  });

  test.each([undefined, null, "text", 1, {}])("%j instead of the title", (title) => {
    expect(deckProblems({ title })).toHaveLength(3);
  });

  test.each([null, "text", 1, {}])("%j instead of the description", (description) => {
    expect(deckProblems({ description })).toHaveLength(2);
  });

  test.each([undefined, null, "text", 1, [], {}])("%j instead of a card", (card) => {
    const cards: unknown[] = createDeck("eins", 1).cards;
    cards[0] = card;
    const problems = deckProblems({ cards });
    // id, deckId, 7 texts, pos, 3 texts of the second example, and status
    expect(problems).toHaveLength(14);
    for (const problem of problems) expect(problem).toMatch(/^eins\.json: card at index 0: /);
  });

  test("problems in several places are reported at once", () => {
    const second = createDeck("zwei", 2);
    second.cards[4].tr = "";
    const files = [
      { name: "eins.json", data: null },
      { name: "zwei.json", data: { ...second, order: 0 } },
    ];
    expect(validateDecks(files)).toEqual([
      "eins.json: is not a deck object",
      "zwei.json: order must be a positive whole number",
      `zwei.json: zwei-005: tr ${missing}`,
    ]);
  });
});

describe("the second example", () => {
  const second = { marked: "Die [Wörter] sind neu.", tr: "Kelimeler yeni.", en: "The words are new." };

  function secondProblems(changes: object, cardChanges: object = {}): string[] {
    return cardProblems({ ...cardChanges, second: { ...second, ...changes } }).map((problem) =>
      problem.replace("eins.json: eins-001: ", ""),
    );
  }

  test("a complete one", () => {
    expect(secondProblems({})).toEqual([]);
  });

  test.each([undefined, null, "x", [], {}])("the value %j", (value) => {
    expect(cardProblems({ second: value })).toEqual(
      ["marked", "tr", "en"].map((field) => `eins.json: eins-001: second ${field} ${missing}`),
    );
  });

  test.each(["marked", "tr", "en"])("the text %s", (field) => {
    for (const text of [undefined, null, 1, "", " ", " x", "x\n"]) {
      expect(secondProblems({ [field]: text })).toEqual([`second ${field} ${missing}`]);
    }
    expect(secondProblems({ [field]: "[a] \u2014 b" })).toEqual([
      `second ${field} contains an em dash`,
    ]);
  });

  test("an unknown field", () => {
    expect(secondProblems({ de: "x" })).toEqual(['second has the unknown field "de"']);
  });

  test("the same sentence as the first example", () => {
    expect(secondProblems({ marked: "Das ist ein erfundenes [Wort]." })).toEqual([
      "second marked is the same sentence as the first example",
    ]);
  });

  test("wrong marks", () => {
    expect(secondProblems({ marked: "Die Wörter sind neu." })).toEqual([
      "second marked must have at least one word in brackets",
    ]);
    expect(secondProblems({ marked: "Die [Wörter sind neu." })).toEqual([
      "second marked must have its brackets in pairs, not nested",
    ]);
    expect(secondProblems({ marked: "Die [Wört]er sind neu." })).toEqual([
      'second marked has the mark "[Wört]", which is only a part of a word',
    ]);
    expect(secondProblems({ marked: "Die Ämter sind [neu]." }, { plural: "Ämter" })).toEqual([
      'second marked must mark "Ämter"',
    ]);
  });
});
