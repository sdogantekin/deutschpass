import { describe, expect, test } from "vitest";
import { validateQuestions } from "../../scripts/validate-questions";
import { createCatalog, IMAGE_FILES, withTranslations } from "../fixtures/questions";

const GENERAL = 0; // index of gen-001
const IMAGE = 20; // index of gen-021, an image question
const FIRST_STATE = 300; // index of bw-001, an image question
const STATE = 301; // index of bw-002

/** Problems of a valid catalog in which one question has other fields. */
function problemsWith(index: number, changes: object, imageFiles = IMAGE_FILES): string[] {
  const catalog: object[] = createCatalog();
  catalog[index] = { ...catalog[index], ...changes };
  return validateQuestions(catalog, imageFiles);
}

const answers = (...texts: unknown[]) => ({ answers: texts.map((de) => ({ de })) });

test("a full catalog is valid", () => {
  const catalog = createCatalog();
  expect(catalog).toHaveLength(460);
  expect(validateQuestions(catalog, IMAGE_FILES)).toEqual([]);
});

describe("counts", () => {
  test("a missing general question", () => {
    expect(validateQuestions(createCatalog().slice(1), IMAGE_FILES)).toEqual([
      "Expected 300 general questions, found 299",
    ]);
  });

  test("a missing state question", () => {
    expect(validateQuestions(createCatalog().slice(0, -1), IMAGE_FILES)).toEqual([
      'Expected 10 questions for state "th", found 9',
    ]);
  });

  test("an additional state question", () => {
    const catalog = createCatalog();
    const eleventh = { ...catalog.at(-1)!, id: "th-011", number: 11 };
    expect(validateQuestions([...catalog, eleventh], IMAGE_FILES)).toEqual([
      "th-011: number must be an integer from 1 to 10",
      'Expected 10 questions for state "th", found 11',
    ]);
  });

  test("an additional question with a used id", () => {
    const catalog = createCatalog();
    expect(validateQuestions([catalog[GENERAL], ...catalog], IMAGE_FILES)).toEqual([
      "gen-001: id is used twice",
      "Expected 300 general questions, found 301",
    ]);
  });
});

describe("id, scope, state, and number", () => {
  test("a duplicate id, with correct counts", () => {
    const catalog = createCatalog();
    catalog[1] = catalog[GENERAL];
    expect(validateQuestions(catalog, IMAGE_FILES)).toEqual(["gen-001: id is used twice"]);
  });

  test("two questions without an id are not duplicates of each other", () => {
    const catalog: object[] = createCatalog();
    catalog[0] = { ...catalog[0], id: undefined };
    catalog[1] = { ...catalog[1], id: undefined };
    expect(validateQuestions(catalog, IMAGE_FILES)).toEqual([
      'Question at index 0: id must be "gen-001"',
      'Question at index 1: id must be "gen-002"',
    ]);
  });

  test("a duplicate number", () => {
    expect(problemsWith(1, { number: 1 })).toEqual(['gen-002: id must be "gen-001"']);
  });

  test.each([
    [GENERAL, "gen-1", 'gen-1: id must be "gen-001"'],
    [STATE, "by-001x", 'by-001x: id must be "bw-002"'],
    [GENERAL, undefined, 'Question at index 0: id must be "gen-001"'],
    [GENERAL, "", 'Question at index 0: id must be "gen-001"'],
  ])("question %i with the id %j", (index, id, problem) => {
    expect(problemsWith(index, { id })).toEqual([problem]);
  });

  test.each([0, 301, 1.5, "1", null, undefined])("the general number %j", (number) => {
    expect(problemsWith(GENERAL, { number })).toEqual([
      "gen-001: number must be an integer from 1 to 300",
    ]);
  });

  test.each([0, 11])("the state number %j", (number) => {
    expect(problemsWith(STATE, { number })).toEqual([
      "bw-002: number must be an integer from 1 to 10",
    ]);
  });

  test.each(["federal", undefined])("the scope %j", (scope) => {
    expect(problemsWith(GENERAL, { scope })).toEqual([
      'gen-001: scope must be "general" or "state"',
      "Expected 300 general questions, found 299",
    ]);
  });

  test.each(["xx", "BW", null, undefined])("the state %j", (state) => {
    expect(problemsWith(STATE, { state })).toEqual([
      "bw-002: state is missing or unknown",
      'Expected 10 questions for state "bw", found 9',
    ]);
  });

  test("a general question with a state", () => {
    expect(problemsWith(GENERAL, { state: "bw" })).toEqual([
      "gen-001: a general question must not have a state",
    ]);
  });
});

describe("order", () => {
  test("two general questions are swapped", () => {
    const [first, second, ...others] = createCatalog();
    expect(validateQuestions([second, first, ...others], IMAGE_FILES)).toEqual([
      "gen-001: must come before gen-002",
    ]);
  });

  test("the state questions come first", () => {
    const catalog = createCatalog();
    expect(validateQuestions([...catalog.slice(FIRST_STATE), ...catalog.slice(0, FIRST_STATE)], IMAGE_FILES)).toEqual([
      "gen-001: must come before th-010",
    ]);
  });

  test("two states are swapped", () => {
    const catalog = createCatalog();
    const bw = catalog.splice(FIRST_STATE, 10);
    catalog.splice(FIRST_STATE + 10, 0, ...bw);
    expect(validateQuestions(catalog, IMAGE_FILES)).toEqual(["bw-001: must come before by-010"]);
  });
});

describe("unknown fields", () => {
  const [{ text, answers }] = createCatalog();

  test.each([
    ["question", { img: "x" }],
    ["question text", { text: { ...text, img: "x" } }],
    ["answer 1", { answers: [{ ...answers[0], img: "x" }, ...answers.slice(1)] }],
  ])("in the %s", (label, changes) => {
    expect(problemsWith(GENERAL, changes)).toEqual([
      `gen-001: ${label} has the unknown field "img"`,
    ]);
  });

  test.each(["explanation", "imageAlt"])("in the %s", (label) => {
    const translated = withTranslations(createCatalog()[IMAGE], "draft");
    const broken = { ...translated, [label]: { ...translated.explanation, de: "x" } };
    expect(problemsWith(IMAGE, broken)).toEqual([
      `gen-021: ${label} has the unknown field "de"`,
    ]);
  });
});

describe("German text and answers", () => {
  test.each([{}, { de: "" }, { de: " " }, { de: " Frage?" }, { de: "Frage?\n" }, { de: 1 }, null])(
    "the question text %j",
    (text) => {
      expect(problemsWith(GENERAL, { text })).toEqual([
        "gen-001: German question text is missing, empty, or has spaces around it",
      ]);
    },
  );

  test.each([undefined, "", " ", "B ", 2])("the answer %j", (answer) => {
    expect(problemsWith(GENERAL, answers("A", answer, "C", "D"))).toEqual([
      "gen-001: German answer 2 is missing, empty, or has spaces around it",
    ]);
  });

  test("two identical answers", () => {
    expect(problemsWith(GENERAL, answers("A", "B", "C", "A"))).toEqual([
      "gen-001: German answer 4 repeats an earlier answer",
    ]);
  });

  test.each([
    [3, answers("A", "B", "C")],
    [5, answers("A", "B", "C", "D", "E")],
    [0, { answers: undefined }],
    [0, { answers: "ABCD" }],
  ])("%i answers", (count, changes) => {
    expect(problemsWith(GENERAL, changes)).toEqual([
      `gen-001: expected 4 answers, found ${count}`,
    ]);
  });

  test.each([-1, 4, 1.5, "1", null, undefined])("the correctIndex %j", (correctIndex) => {
    expect(problemsWith(GENERAL, { correctIndex })).toEqual([
      "gen-001: correctIndex must be an integer from 0 to 3",
    ]);
  });

  test.each(["", " Thema", 1])("the topic %j", (topic) => {
    expect(problemsWith(GENERAL, { topic })).toEqual([
      "gen-001: topic is empty or has spaces around it",
    ]);
  });
});

describe("images", () => {
  test("a missing file", () => {
    expect(problemsWith(IMAGE, {}, IMAGE_FILES.slice(1))).toEqual([
      'gen-021: image file "gen-021.png" does not exist',
    ]);
  });

  test.each(["gen-055.png", "GEN-021.png", "", null])("the image %j", (image) => {
    expect(problemsWith(IMAGE, { image })).toEqual([
      `gen-021: image ${JSON.stringify(image)} is not named after the id`,
    ]);
  });

  test("an image question without an image", () => {
    expect(problemsWith(IMAGE, { image: undefined })).toEqual(["gen-021: image is missing"]);
  });

  test("an image on another question", () => {
    const files = [...IMAGE_FILES, "gen-001.png"];
    expect(problemsWith(GENERAL, { image: "gen-001.png" }, files)).toEqual([
      "gen-001: has an image, but is not an image question",
    ]);
  });
});

describe("translations", () => {
  const [question] = createCatalog();

  test.each([undefined, "done"])("the status %j", (translationStatus) => {
    expect(problemsWith(GENERAL, { translationStatus })).toEqual([
      'gen-001: translationStatus must be "none", "draft", or "reviewed"',
    ]);
  });

  describe.each(["draft", "reviewed"] as const)("with the status %s", (status) => {
    const translated = withTranslations(question, status);

    test("complete translations are valid", () => {
      expect(problemsWith(GENERAL, translated)).toEqual([]);
    });

    test.each(["tr", "en"])("a missing %s text", (language) => {
      const missing = { [language]: undefined };
      const changes = {
        ...translated,
        text: { ...translated.text, ...missing },
        answers: translated.answers.map((answer, index) =>
          index === 3 ? { ...answer, ...missing } : answer,
        ),
        explanation: { ...translated.explanation, ...missing },
      };
      expect(problemsWith(GENERAL, changes)).toEqual(
        ["question text", "answer 4", "explanation"].map(
          (label) => `gen-001: ${label} (${language}) is missing, empty, or has spaces around it`,
        ),
      );
    });

    test("an image needs an imageAlt in both languages", () => {
      const withImage = withTranslations(createCatalog()[IMAGE], status);
      const problemsWithAlt = (imageAlt?: object) =>
        problemsWith(IMAGE, { ...withImage, imageAlt });
      const tr = "gen-021: imageAlt (tr) is missing, empty, or has spaces around it";
      const en = "gen-021: imageAlt (en) is missing, empty, or has spaces around it";
      expect(problemsWithAlt({ tr: "x", en: "x" })).toEqual([]);
      expect(problemsWithAlt({ tr: "x" })).toEqual([en]);
      expect(problemsWithAlt({ en: "x" })).toEqual([tr]);
      expect(problemsWithAlt()).toEqual([tr, en]);
    });

    test("an imageAlt without an image", () => {
      expect(problemsWith(GENERAL, { ...translated, imageAlt: { tr: "x", en: "x" } })).toEqual([
        "gen-001: there is an imageAlt, but no image",
      ]);
    });

    test.each(["tr", "en"])("an em dash in a %s text", (language) => {
      const dash = { [language]: "a \u2014 b" };
      const withImage = withTranslations(createCatalog()[IMAGE], status);
      const changes = {
        text: { ...withImage.text, ...dash },
        answers: withImage.answers.map((answer, index) => ({
          ...answer,
          [language]: `${index} \u2014 b`,
        })),
        explanation: { ...withImage.explanation, ...dash },
        imageAlt: { ...withImage.imageAlt, ...dash },
      };
      const labels = ["question text", "answer 1", "answer 2", "answer 3", "answer 4"];
      expect(problemsWith(IMAGE, { ...withImage, ...changes })).toEqual(
        [...labels, "explanation", "imageAlt"].map(
          (label) => `gen-021: ${label} (${language}) contains an em dash`,
        ),
      );
    });

    test.each(["tr", "en"])("two answers with the same %s text", (language) => {
      const same = translated.answers.map((answer, index) =>
        index === 1 || index === 3 ? { ...answer, [language]: "Same" } : answer,
      );
      expect(problemsWith(GENERAL, { ...translated, answers: same })).toEqual([
        `gen-001: answer 4 (${language}) repeats an earlier answer`,
      ]);
    });

    test("a missing explanation", () => {
      expect(problemsWith(GENERAL, { ...translated, explanation: undefined })).toEqual([
        "gen-001: explanation (tr) is missing, empty, or has spaces around it",
        "gen-001: explanation (en) is missing, empty, or has spaces around it",
      ]);
    });
  });

  test.each(["tr", "en"])("the status none with a %s text", (language) => {
    const text = { ...question.text, [language]: "x" };
    expect(problemsWith(GENERAL, { text })).toEqual([
      'gen-001: question text has a translation, but translationStatus is "none"',
    ]);
  });

  test("the status none with a translated answer", () => {
    const [first, ...others] = question.answers;
    expect(problemsWith(GENERAL, { answers: [{ ...first, en: "x" }, ...others] })).toEqual([
      'gen-001: answer 1 has a translation, but translationStatus is "none"',
    ]);
  });

  test("a German em dash is valid", () => {
    expect(problemsWith(GENERAL, { text: { de: "A \u2014 B?" } })).toEqual([]);
  });

  test("the status none with an imageAlt", () => {
    expect(problemsWith(IMAGE, { imageAlt: { tr: "x", en: "x" } })).toEqual([
      'gen-021: there is an imageAlt, but translationStatus is "none"',
    ]);
  });

  test("the status none with an explanation", () => {
    expect(problemsWith(GENERAL, { explanation: { tr: "x" } })).toEqual([
      'gen-001: there is an explanation, but translationStatus is "none"',
    ]);
  });
});

describe("malformed input", () => {
  test.each([undefined, null, "text", 1, {}])("%j instead of a list", (input) => {
    expect(validateQuestions(input, IMAGE_FILES)).toEqual(["The catalog is not a list of questions"]);
  });

  test.each([undefined, null, "text", 1, [], {}, { answers: [null, 1, "x", []] }])(
    "%j instead of a question",
    (entry) => {
      const catalog: unknown[] = createCatalog();
      catalog[GENERAL] = entry;
      const problems = validateQuestions(catalog, IMAGE_FILES);
      expect(problems[0]).toMatch(/^Question at index 0: /);
      expect(problems.at(-1)).toBe("Expected 300 general questions, found 299");
    },
  );
});
