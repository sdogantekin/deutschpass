import {
  inOrder,
  partsOf,
  TIP_GROUPS,
  TIP_STATUSES,
  tilesOf,
  type Table,
  type Text,
  type Tip,
} from "../src/b1/tip.ts";
import { readMarks, withoutBrackets } from "./marks.ts";
import {
  fieldsOf,
  isOneOf,
  isText,
  textProblems,
  unknownFieldProblems,
  type Fields,
} from "./validate-decks.ts";

// Longest texts, in characters without brackets (D55)
const TITLE = 40;
const DESCRIPTION = 90;
const TRICK = 160;
const RULE_TEXT = 220;
const GERMAN = 90;
const EXPLANATION = 200;
const MEANING = 120;

const PART = 20;
/** Longest word in a cell, by the number of columns. More does not fit at 320px (D54). */
const CELL_WORD: Record<number, number> = { 2: 18, 3: 11, 4: 8, 5: 6 };

const SLUG = /^[a-z]+(-[a-z]+)*$/;
const GAP = "___";

/**
 * Words that are small in the middle of a sentence. Nobody can list all of them. "Sie", "Ihr", "Du",
 * and "Morgen" can be capital there, so they are missing on purpose.
 */
const SMALL_WORDS = new Set(
  (
    "ich er es wir man der die das den dem ein eine einen einem einer mein meine meinen meiner " +
    "wann warum was wer wen wem wie wo woher wohin worauf worüber welche welcher welches " +
    "wenn weil dass ob und aber denn oder dann deshalb trotzdem heute gestern nicht " +
    "am im um in an auf mit nach bei beim zum zur von vom vor für seit ohne"
  ).split(" "),
);

const TIP_FIELDS: string[] = [
  "slug",
  "group",
  "order",
  "status",
  "title",
  "description",
  "trick",
  "rules",
  "mistake",
  "phrases",
  "decks",
  "exercises",
] satisfies (keyof Tip)[];
const RULE_FIELDS: string[] = [
  "title",
  "text",
  "table",
  "examples",
] satisfies (keyof Tip["rules"][number])[];
const TABLE_FIELDS: string[] = ["columns", "rows"] satisfies (keyof Table)[];
const LANGUAGES: string[] = ["tr", "en"] satisfies (keyof Text)[];

const EXERCISE_FIELDS: Record<string, string[]> = {
  gap: ["de", "hint", "answer", "distractors"],
  build: ["right"],
  mistake: ["wrong", "right"],
  reply: ["de", "answer", "distractors"],
};

type TextRules = { max?: number; brackets?: "none" | "needed" };

/** Returns all problems of all tips. An empty list means that they are valid. */
export function validateTips(
  files: { name: string; data: unknown }[],
  deckIds: string[],
): string[] {
  const problems: string[] = [];
  const orders = new Map<unknown, string>();
  for (const { name, data } of files) {
    if (typeof data !== "object" || data === null || Array.isArray(data)) {
      problems.push(`${name}: is not a tip object`);
      continue;
    }
    const tip = fieldsOf(data);
    problems.push(...tipProblems(name, tip, deckIds).map((problem) => `${name}: ${problem}`));
    const first = orders.get(tip.order);
    if (first !== undefined) problems.push(`${name}: order is already used in ${first}`);
    else if (isOrder(tip.order)) orders.set(tip.order, name);
  }
  return problems;
}

function isOrder(value: unknown): boolean {
  return Number.isInteger(value) && (value as number) > 0;
}

function tipProblems(name: string, tip: Fields, deckIds: string[]): string[] {
  const { slug, group, order, status, mistake, phrases, decks } = tip;
  const problems = unknownFieldProblems(tip, TIP_FIELDS);

  const expectedSlug = name.replace(/\.json$/, "");
  if (!SLUG.test(expectedSlug)) {
    problems.push("file name may only have a to z and single hyphens before .json");
  } else if (slug !== expectedSlug) {
    problems.push(`slug must be "${expectedSlug}", like the file name`);
  }
  if (!isOneOf(group, TIP_GROUPS)) problems.push(`group must be one of: ${TIP_GROUPS.join(", ")}`);
  if (!isOrder(order)) problems.push("order must be a positive whole number");
  if (!isOneOf(status, TIP_STATUSES)) {
    problems.push(`status must be one of: ${TIP_STATUSES.join(", ")}`);
  }

  // The title and the description also stand in the head of the page, where nothing is bold.
  problems.push(...translationProblems("title", tip.title, { max: TITLE, brackets: "none" }));
  problems.push(
    ...translationProblems("description", tip.description, { max: DESCRIPTION, brackets: "none" }),
  );
  problems.push(...translationProblems("trick", tip.trick, { max: TRICK }));

  problems.push(...listProblems("rules", tip.rules, 2, 4, ruleProblems));

  const { wrong, right, why } = fieldsOf(mistake);
  problems.push(
    ...unknownFieldProblems(fieldsOf(mistake), ["wrong", "right", "why"], "mistake "),
    ...germanProblems("mistake wrong", wrong, { brackets: "needed" }),
    ...germanProblems("mistake right", right, { brackets: "needed" }),
    ...sameSentenceProblems("mistake", wrong, right),
    ...translationProblems("mistake why", why, { max: EXPLANATION }),
  );

  if (phrases !== undefined) {
    problems.push(...listProblems("phrases", phrases, 1, Infinity, phraseGroupProblems));
  }
  if (decks !== undefined) {
    problems.push(
      ...listProblems("decks", decks, 1, Infinity, (label, deck) =>
        isOneOf(deck, deckIds) ? [] : [`${label}: the deck ${JSON.stringify(deck)} does not exist`],
      ),
    );
    if (hasTwice(decks)) problems.push("decks has the same deck twice");
  }

  problems.push(
    ...listProblems("exercises", tip.exercises, 5, 5, (label, exercise) =>
      exerciseProblems(
        label,
        fieldsOf(exercise),
        SLUG.test(expectedSlug) ? expectedSlug : undefined,
      ),
    ),
  );
  if (Array.isArray(tip.exercises)) {
    const ids = tip.exercises.map((exercise) => fieldsOf(exercise).id).filter(isText);
    if (hasTwice(ids)) problems.push("exercises has the same id twice");
  }
  return problems;
}

/** Checks the length of a list, and every item with a label like "rules 1". */
function listProblems(
  label: string,
  list: unknown,
  min: number,
  max: number,
  check: (label: string, item: unknown) => string[],
): string[] {
  if (!Array.isArray(list)) return [`${label} must be a list`];
  const problems = list.flatMap((item, index) => check(`${label} ${index + 1}`, item));
  if (list.length < min || list.length > max) {
    const expected = max === Infinity ? `at least ${min}` : min === max ? min : `${min} to ${max}`;
    problems.unshift(`${label}: expected ${expected}, found ${list.length}`);
  }
  return problems;
}

function hasTwice(list: unknown): boolean {
  return Array.isArray(list) && new Set(list).size !== list.length;
}

function ruleProblems(label: string, value: unknown): string[] {
  const rule = fieldsOf(value);
  return [
    ...unknownFieldProblems(rule, RULE_FIELDS, `${label} `),
    ...translationProblems(`${label} title`, rule.title, { max: TITLE }),
    ...translationProblems(`${label} text`, rule.text, { max: RULE_TEXT }),
    ...(rule.table === undefined ? [] : tableProblems(`${label} table`, rule.table)),
    ...listProblems(`${label} examples`, rule.examples, 1, 3, (place, example) =>
      exampleProblems(place, example, "needed"),
    ),
  ];
}

function phraseGroupProblems(label: string, value: unknown): string[] {
  const group = fieldsOf(value);
  return [
    ...unknownFieldProblems(group, ["title", "items"], `${label} `),
    ...translationProblems(`${label} title`, group.title, { max: TITLE }),
    ...listProblems(`${label} items`, group.items, 1, Infinity, (place, item) =>
      exampleProblems(place, item, "none"),
    ),
  ];
}

function exampleProblems(label: string, value: unknown, brackets: TextRules["brackets"]): string[] {
  const { de, ...translations } = fieldsOf(value);
  return [
    ...germanProblems(`${label} (de)`, de, { brackets }),
    ...translationProblems(label, translations, { brackets }),
  ];
}

function tableProblems(label: string, value: unknown): string[] {
  const table = fieldsOf(value);
  const problems = unknownFieldProblems(table, TABLE_FIELDS, `${label} `);
  const { columns, rows } = table;
  if (!Array.isArray(columns) || !Array.isArray(rows)) {
    return [...problems, `${label} needs the lists "columns" and "rows"`];
  }
  const longest = CELL_WORD[columns.length];
  if (longest === undefined) {
    return [...problems, `${label}: expected 2 to 5 columns, found ${columns.length}`];
  }
  if (rows.length === 0) problems.push(`${label} has no rows`);

  [columns, ...rows].forEach((row: unknown, rowIndex) => {
    const place = rowIndex === 0 ? `${label} columns` : `${label} row ${rowIndex}`;
    if (!Array.isArray(row) || row.length !== columns.length) {
      problems.push(`${place} must have ${columns.length} cells`);
      return;
    }
    row.forEach((cell: unknown, index) => {
      if (rowIndex === 0 && index === 0 && cell === "") return;
      const cellLabel = `${place}, cell ${index + 1}`;
      const isGerman = typeof cell === "string";
      problems.push(
        ...(isGerman ? germanProblems(cellLabel, cell) : translationProblems(cellLabel, cell)),
      );
      const texts = isGerman ? [cell] : LANGUAGES.map((language) => fieldsOf(cell)[language]);
      for (const word of texts.filter(isText).flatMap((text) => withoutBrackets(text).split(/\s+/))) {
        if (word.length > longest) {
          problems.push(`${cellLabel}: "${word}" has more than ${longest} characters`);
        }
      }
    });
  });
  return problems;
}

/** `slug` is undefined when the file name is not valid, because then no id can be right. */
function exerciseProblems(label: string, exercise: Fields, slug: string | undefined): string[] {
  const { id, kind, meaning, explanation } = exercise;
  const problems: string[] = [];
  if (
    slug !== undefined &&
    (typeof id !== "string" || !new RegExp(`^${slug}-[1-9][0-9]*$`).test(id))
  ) {
    problems.push(`${label}: id must be "${slug}-" and a number`);
  }
  problems.push(...translationProblems(`${label} meaning`, meaning, { max: MEANING }));
  problems.push(...translationProblems(`${label} explanation`, explanation, { max: EXPLANATION }));

  // Without a known kind, nobody can say which fields belong to the exercise.
  if (typeof kind !== "string" || !Object.hasOwn(EXERCISE_FIELDS, kind)) {
    const kinds = Object.keys(EXERCISE_FIELDS).join(", ");
    return [...problems, `${label}: kind must be one of: ${kinds}`];
  }
  const known = ["id", "kind", "meaning", "explanation", ...EXERCISE_FIELDS[kind]];
  problems.push(...unknownFieldProblems(exercise, known, `${label} `));
  if (kind === "build") problems.push(...buildProblems(label, exercise.right));
  else if (kind === "mistake") problems.push(...findMistakeProblems(label, exercise));
  else problems.push(...choiceProblems(label, exercise, kind === "gap"));
  return problems;
}

/** Checks the kinds "gap" and "reply". */
function choiceProblems(label: string, exercise: Fields, isGap: boolean): string[] {
  const { de, hint, answer, distractors } = exercise;
  const problems = germanProblems(`${label} de`, de, { brackets: "none" });
  if (isText(de)) {
    const gaps = de.match(/_+/g) ?? [];
    if (isGap && (gaps.length !== 1 || gaps[0] !== GAP)) {
      problems.push(`${label} de must have exactly one gap "${GAP}"`);
    }
    if (!isGap && gaps.length > 0) problems.push(`${label} de must not have a gap`);
  }
  if (hint !== undefined) {
    problems.push(...germanProblems(`${label} hint`, hint, { brackets: "none" }));
  }
  problems.push(...germanProblems(`${label} answer`, answer, { brackets: "none" }));
  problems.push(
    ...listProblems(`${label} distractors`, distractors, 2, isGap ? 3 : 2, (place, text) =>
      germanProblems(place, text, { brackets: "none" }),
    ),
  );
  if (Array.isArray(distractors)) {
    const options = [answer, ...distractors].filter(isText).map((text) => text.toLowerCase());
    if (hasTwice(options)) problems.push(`${label} has the same option twice`);
  }
  return problems;
}

function buildProblems(label: string, right: unknown): string[] {
  const problems = listProblems(`${label} right`, right, 1, Infinity, orderProblems);
  if (!Array.isArray(right) || right.length === 0 || !right.every(isText)) return problems;

  const orders = right.map(partsOf);
  const parts = orders[0];
  if (parts.length < 4 || parts.length > 8) {
    problems.push(`${label}: expected 4 to 8 parts, found ${parts.length}`);
  }
  for (const part of parts) {
    if (!isText(part) || part.includes("|")) {
      problems.push(`${label}: parts must be separated by " | " and must not be empty`);
    } else if (part.length > PART) {
      problems.push(`${label}: the part "${part}" has more than ${PART} characters`);
    }
  }

  const key = (texts: string[]) => texts.join(" | ");
  const tiles = key(tilesOf(right));
  orders.forEach((order, index) => {
    if (key(inOrder(order)) !== tiles) {
      problems.push(`${label} right ${index + 1} does not use exactly the parts of the first order`);
    }
  });
  const keys = orders.map(key);
  if (hasTwice(keys)) problems.push(`${label} has the same order twice`);
  if (keys.includes(tiles)) {
    problems.push(`${label}: the parts are offered in a right order, so there is nothing to do`);
  }

  if (new Set(right.map((order) => order.at(-1))).size > 1) {
    problems.push(`${label}: all orders must end with the same mark`);
  }
  return problems;
}

/** Checks one order of a "build" exercise, without comparing it with the others. */
function orderProblems(label: string, order: unknown): string[] {
  const problems = markedTextProblems(label, order, { brackets: "none" });
  if (!isText(order)) return problems;

  problems.push(...lengthProblems(label, order.replaceAll(" | ", " "), GERMAN));
  if (!/[^,.!?][.!?]$/.test(order)) {
    problems.push(`${label} must end with exactly one mark: . ! or ?`);
  }
  const parts = order.split(" | ");
  for (const part of parts.slice(0, -1)) {
    if (/[.!?]$|[,.!?],$/.test(part)) {
      problems.push(`${label}: only one comma may stand at the end of "${part}"`);
    }
  }
  for (const part of parts) {
    const [word] = part.split(/[\s,.!?]/);
    if (word !== word.toLowerCase() && SMALL_WORDS.has(word.toLowerCase())) {
      problems.push(`${label}: "${word}" must be small, as in the middle of a sentence`);
    }
  }
  return problems;
}

function findMistakeProblems(label: string, { wrong, right }: Fields): string[] {
  const problems = [
    ...germanProblems(`${label} wrong`, wrong, { brackets: "needed" }),
    ...germanProblems(`${label} right`, right, { brackets: "needed" }),
    ...sameSentenceProblems(label, wrong, right),
  ];
  // The user taps one word.
  if (isText(wrong)) {
    const { marks } = readMarks("", wrong);
    const marked = marks.map(({ start, end }) => withoutBrackets(wrong).slice(start, end).trim());
    if (marks.length > 1 || marked.some((text) => /\s/.test(text))) {
      problems.push(`${label} wrong must have exactly one word in brackets`);
    }
  }
  return problems;
}

function sameSentenceProblems(label: string, wrong: unknown, right: unknown): string[] {
  if (!isText(wrong) || !isText(right)) return [];
  return withoutBrackets(wrong) === withoutBrackets(right)
    ? [`${label}: wrong and right are the same sentence`]
    : [];
}

/** Checks TR and EN. */
function translationProblems(
  label: string,
  value: unknown,
  rules: TextRules = {},
): string[] {
  const text = fieldsOf(value);
  const { brackets } = rules;
  // Only the German sentence of an example must have brackets.
  const ownRules: TextRules = { ...rules, brackets: brackets === "needed" ? undefined : brackets };
  return [
    ...LANGUAGES.flatMap((language) =>
      markedTextProblems(`${label} (${language})`, text[language], ownRules),
    ),
    ...unknownFieldProblems(text, LANGUAGES, `${label} `),
  ];
}

function germanProblems(label: string, text: unknown, rules: TextRules = {}): string[] {
  return markedTextProblems(label, text, { max: GERMAN, ...rules });
}

function markedTextProblems(label: string, text: unknown, { max, brackets }: TextRules): string[] {
  const problems = textProblems(label, text);
  if (!isText(text)) return problems;

  if (max !== undefined) problems.push(...lengthProblems(label, withoutBrackets(text), max));
  if (brackets === "none") {
    if (/[[\]]/.test(text)) problems.push(`${label} must not have brackets`);
    return problems;
  }
  if (text.includes(".].")) problems.push(`${label} shows two full stops at ".]."`);
  const { marks, problems: markProblems } = readMarks(label, text);
  if (brackets === "needed" && marks.length === 0 && markProblems.length === 0) {
    problems.push(`${label} must have at least one word in brackets`);
  }
  return [...problems, ...markProblems];
}

function lengthProblems(label: string, { length }: string, max: number): string[] {
  return length > max ? [`${label} has ${length} characters, at most ${max} are allowed`] : [];
}
