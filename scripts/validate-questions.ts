import { STATE_CODES, type Question } from "../src/citizenship/question.ts";
import { IMAGE_QUESTION_IDS } from "./parse-catalog.ts";

const GENERAL_COUNT = 300;
const STATE_COUNT = 10;
const ANSWER_COUNT = 4;

const QUESTION_FIELDS: string[] = [
  "id",
  "scope",
  "state",
  "number",
  "topic",
  "text",
  "answers",
  "correctIndex",
  "explanation",
  "image",
  "imageAlt",
  "translationStatus",
] satisfies (keyof Question)[];

/** All ids in the order of the file (D19). */
const IDS_IN_ORDER = [
  ...Array.from({ length: GENERAL_COUNT }, (_, index) => createId("gen", index + 1)),
  ...STATE_CODES.flatMap((code) =>
    Array.from({ length: STATE_COUNT }, (_, index) => createId(code, index + 1)),
  ),
];

type Fields = Record<string, unknown>;

function createId(prefix: string, number: number): string {
  return `${prefix}-${String(number).padStart(3, "0")}`;
}

/** Reading a field of the result never throws, whatever the value is. */
function fieldsOf(value: unknown): Fields {
  return typeof value === "object" && value !== null ? (value as Fields) : {};
}

function isText(value: unknown): value is string {
  return typeof value === "string" && value !== "" && value === value.trim();
}

function isIntegerBetween(value: unknown, min: number, max: number): value is number {
  return Number.isInteger(value) && (value as number) >= min && (value as number) <= max;
}

/** Returns all problems. An empty list means that the catalog is valid. */
export function validateQuestions(
  questions: unknown,
  imageFiles: string[], // file names in public/images/questions
): string[] {
  if (!Array.isArray(questions)) return ["The catalog is not a list of questions"];

  const problems: string[] = [];
  const all = questions.map(fieldsOf);
  const ids = new Set<unknown>();

  all.forEach((question, index) => {
    const name = isText(question.id) ? question.id : `Question at index ${index}`;
    for (const problem of questionProblems(question, imageFiles)) {
      problems.push(`${name}: ${problem}`);
    }
    if (isText(question.id) && ids.has(question.id)) problems.push(`${name}: id is used twice`);
    ids.add(question.id);
  });
  problems.push(...orderProblems(all));

  const general = all.filter((question) => question.scope === "general").length;
  if (general !== GENERAL_COUNT) {
    problems.push(`Expected ${GENERAL_COUNT} general questions, found ${general}`);
  }
  for (const code of STATE_CODES) {
    const count = all.filter(({ scope, state }) => scope === "state" && state === code).length;
    if (count !== STATE_COUNT) {
      problems.push(`Expected ${STATE_COUNT} questions for state "${code}", found ${count}`);
    }
  }
  return problems;
}

/** Compares each question with the one before it. Unknown ids are reported elsewhere. */
function orderProblems(all: Fields[]): string[] {
  const positions = all
    .map(({ id }) => IDS_IN_ORDER.findIndex((known) => known === id))
    .filter((position) => position >= 0);
  return positions.flatMap((position, index) =>
    index > 0 && position < positions[index - 1]
      ? [`${IDS_IN_ORDER[position]}: must come before ${IDS_IN_ORDER[positions[index - 1]]}`]
      : [],
  );
}

function questionProblems(question: Fields, imageFiles: string[]): string[] {
  const answers = Array.isArray(question.answers) ? question.answers.map(fieldsOf) : [];
  return [
    ...identityProblems(question),
    ...germanProblems(question, answers),
    ...translationProblems(question, answers),
    ...unknownFieldProblems(question, answers),
    ...(isIntegerBetween(question.correctIndex, 0, ANSWER_COUNT - 1)
      ? []
      : [`correctIndex must be an integer from 0 to ${ANSWER_COUNT - 1}`]),
    ...(question.topic === undefined || isText(question.topic)
      ? []
      : ["topic is empty or has spaces around it"]),
    ...imageProblems(question, imageFiles),
  ];
}

/** The known image questions must have a file named after their id. All others have no image. */
function imageProblems({ id, image }: Fields, imageFiles: string[]): string[] {
  if (!IMAGE_QUESTION_IDS.some((known) => known === id)) {
    return image === undefined ? [] : ["has an image, but is not an image question"];
  }
  if (image === undefined) return ["image is missing"];
  if (typeof image !== "string" || image.replace(/\.[^.]*$/, "") !== id) {
    return [`image ${JSON.stringify(image)} is not named after the id`];
  }
  return imageFiles.includes(image) ? [] : [`image file "${image}" does not exist`];
}

function unknownFieldProblems(question: Fields, answers: Fields[]): string[] {
  const parts: [string, Fields, string[]][] = [
    ["question", question, QUESTION_FIELDS],
    ["question text", fieldsOf(question.text), ["de", "tr", "en"]],
    ...answers.map((answer, index): [string, Fields, string[]] => [
      `answer ${index + 1}`,
      answer,
      ["de", "tr", "en"],
    ]),
    ["explanation", fieldsOf(question.explanation), ["tr", "en"]],
    ["imageAlt", fieldsOf(question.imageAlt), ["tr", "en"]],
  ];
  return parts.flatMap(([label, part, known]) =>
    Object.keys(part)
      .filter((field) => !known.includes(field))
      .map((field) => `${label} has the unknown field "${field}"`),
  );
}

/** Checks scope, state, number, and id. */
function identityProblems({ id, scope, state, number }: Fields): string[] {
  if (scope !== "general" && scope !== "state") return ['scope must be "general" or "state"'];

  const problems: string[] = [];
  const code = STATE_CODES.find((known) => known === state);
  if (scope === "general" && state !== undefined) {
    problems.push("a general question must not have a state");
  }
  if (scope === "state" && !code) problems.push("state is missing or unknown");

  const max = scope === "general" ? GENERAL_COUNT : STATE_COUNT;
  const prefix = scope === "general" ? "gen" : code;
  if (!isIntegerBetween(number, 1, max)) {
    problems.push(`number must be an integer from 1 to ${max}`);
  } else if (prefix) {
    const expected = createId(prefix, number);
    if (id !== expected) problems.push(`id must be "${expected}"`);
  }
  return problems;
}

function germanProblems(question: Fields, answers: Fields[]): string[] {
  const problems: string[] = [];
  if (!isText(fieldsOf(question.text).de)) {
    problems.push("German question text is missing, empty, or has spaces around it");
  }
  if (answers.length !== ANSWER_COUNT) {
    problems.push(`expected ${ANSWER_COUNT} answers, found ${answers.length}`);
  }
  answers.forEach(({ de }, index) => {
    if (!isText(de)) {
      problems.push(`German answer ${index + 1} is missing, empty, or has spaces around it`);
    } else if (answers.findIndex((answer) => answer.de === de) < index) {
      problems.push(`German answer ${index + 1} repeats an earlier answer`);
    }
  });
  return problems;
}

function translationProblems(question: Fields, answers: Fields[]): string[] {
  const { translationStatus: status, explanation, image, imageAlt } = question;
  const parts: [string, Fields][] = [
    ["question text", fieldsOf(question.text)],
    ...answers.map((answer, index): [string, Fields] => [`answer ${index + 1}`, answer]),
  ];

  const problems: string[] = [];
  if (image === undefined && imageAlt !== undefined) {
    problems.push("there is an imageAlt, but no image");
  }

  if (status === "none") {
    for (const [label, part] of parts) {
      if (part.tr !== undefined || part.en !== undefined) {
        problems.push(`${label} has a translation, but translationStatus is "none"`);
      }
    }
    if (image !== undefined && imageAlt !== undefined) {
      problems.push('there is an imageAlt, but translationStatus is "none"');
    }
    if (explanation !== undefined) {
      problems.push('there is an explanation, but translationStatus is "none"');
    }
  } else if (status === "draft" || status === "reviewed") {
    parts.push(["explanation", fieldsOf(explanation)]);
    if (image !== undefined) parts.push(["imageAlt", fieldsOf(imageAlt)]);
    for (const [label, part] of parts) {
      for (const language of ["tr", "en"]) {
        const text = part[language];
        if (!isText(text)) {
          problems.push(`${label} (${language}) is missing, empty, or has spaces around it`);
        } else if (text.includes("\u2014")) {
          problems.push(`${label} (${language}) contains an em dash`);
        }
      }
    }
    for (const language of ["tr", "en"]) {
      const texts = answers.map((answer) => answer[language]);
      texts.forEach((text, index) => {
        if (isText(text) && texts.indexOf(text) < index) {
          problems.push(`answer ${index + 1} (${language}) repeats an earlier answer`);
        }
      });
    }
  } else {
    problems.push('translationStatus must be "none", "draft", or "reviewed"');
  }
  return problems;
}
