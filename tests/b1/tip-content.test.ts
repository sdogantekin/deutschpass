import { expect, test } from "vitest";
import { tilesOf, type Exercise, type Tip } from "../../src/b1/tip";
import {
  buildAnswer,
  endMarkOf,
  isRight,
  optionsOf,
  rightSentences,
  shownParts,
  wordsOf,
} from "../../src/b1/tip-answer";

// Every real exercise with the real check. The expected answers come from the files
// as they are written, and no test names a tip or a sentence.

const tips = Object.values(
  import.meta.glob<Tip>("../../content/b1/tips/*.json", { eager: true, import: "default" }),
);
const all = tips.flatMap(({ exercises }) => exercises);
const ofKind = <K extends Exercise["kind"]>(kind: K) =>
  all.filter((exercise) => exercise.kind === kind) as Extract<Exercise, { kind: K }>[];

/** "ich | bleibe, | wenn ..." as a finished sentence. */
const finished = (order: string) =>
  order[0].toUpperCase() + order.slice(1).replaceAll(" | ", " ");
const withoutMarks = (order: string) => order.replace(/[,.!?]/g, "").split(" | ");

test("every kind has exercises", () => {
  expect(new Set(all.map(({ kind }) => kind)).size).toBe(4);
});

test("in every gap and reply, only the listed answer is right", () => {
  for (const exercise of [...ofKind("gap"), ...ofKind("reply")]) {
    const options = optionsOf(exercise);
    expect([...options].sort(), exercise.id).toEqual(
      [exercise.answer, ...exercise.distractors].sort(),
    );
    expect(options.filter((option) => isRight(exercise, option)), exercise.id).toEqual([
      exercise.answer,
    ]);
  }
});

test("in every mistake, only the marked word is right", () => {
  for (const exercise of ofKind("mistake")) {
    const words = wordsOf(exercise);
    const [, marked] = /\[(.+?)\]/.exec(exercise.wrong)!;
    const found = words.filter((_, index) => isRight(exercise, `${index}`));
    expect(found, exercise.id).toHaveLength(1);
    expect(found[0].replace(/[,.!?]/g, ""), exercise.id).toBe(marked);
    expect(words.join(" "), exercise.id).toBe(exercise.wrong.replace(/[[\]]/g, ""));
  }
});

test("every listed order of a build is right and looks like the finished sentence", () => {
  for (const exercise of ofKind("build")) {
    const { id, right } = exercise;
    for (const order of right) {
      const parts = withoutMarks(order);
      const answer = buildAnswer(parts);
      expect(tilesOf(right).sort(), id).toEqual([...parts].sort());
      expect(isRight(exercise, answer), order).toBe(true);
      expect(shownParts(exercise, parts).join(" ") + endMarkOf(exercise)).toBe(finished(order));
      expect(rightSentences(exercise, answer)).toEqual({
        first: finished(order),
        others: right.filter((other) => other !== order).map(finished),
      });
    }
  }
});

test("a build is wrong as offered, and with two neighbours swapped", () => {
  for (const exercise of ofKind("build")) {
    const listed = exercise.right.map((order) => withoutMarks(order).join(" "));
    const offered = tilesOf(exercise.right);
    expect(isRight(exercise, buildAnswer(offered)), exercise.id).toBe(false);

    const swapped = exercise.right.map(withoutMarks).flatMap((parts) =>
      parts.slice(1).map((part, index) => [
        ...parts.slice(0, index), part, parts[index], ...parts.slice(index + 2),
      ]),
    );
    for (const parts of swapped) {
      const isListed = listed.includes(parts.join(" "));
      expect(isRight(exercise, buildAnswer(parts)), parts.join(" ")).toBe(isListed);
    }
  }
});
