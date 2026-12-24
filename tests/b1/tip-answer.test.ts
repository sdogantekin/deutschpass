import { expect, test } from "vitest";
import {
  buildAnswer,
  endMarkOf,
  isRight,
  optionsOf,
  placedParts,
  rightSentences,
  shownParts,
  wordsOf,
} from "../../src/b1/tip-answer";
import { nextTip } from "../../src/b1/tip-session";
import type { Exercise } from "../../src/b1/tip";
import { createTip } from "../fixtures/tips";

const [gap, build, mistake, reply] = createTip("eins", 1).exercises as [
  Extract<Exercise, { kind: "gap" }>,
  Extract<Exercise, { kind: "build" }>,
  Extract<Exercise, { kind: "mistake" }>,
  Extract<Exercise, { kind: "reply" }>,
];

test("only the answer of a gap or a reply is right, also with other capital letters", () => {
  expect(optionsOf(gap)).toEqual(["bleibe", "Bleiben", "bleibt"]);
  expect(optionsOf(gap).map((option) => isRight(gap, option))).toEqual([true, false, false]);
  expect(isRight(gap, "Bleibe")).toBe(false);
  expect(optionsOf(reply).filter((option) => isRight(reply, option))).toEqual(["Danke, gut."]);
});

test("in a mistake, only the word in brackets is right", () => {
  expect(wordsOf(mistake)).toEqual(["Ich", "denke", "für", "dich."]);
  expect(wordsOf(mistake).map((_, index) => isRight(mistake, `${index}`))).toEqual([
    false, false, true, false,
  ]);
  const twice = { ...mistake, wrong: "In Berlin wohne ich [in]." };
  expect(wordsOf(twice)).toEqual(["In", "Berlin", "wohne", "ich", "in."]);
  expect(isRight(twice, "4")).toBe(true);
});

test("every listed order of a build is right, and the user's order comes first", () => {
  const model = "Wenn es regnet, bleibe ich.";
  const second = "Ich bleibe, wenn es regnet.";
  const answer = (text: string) => buildAnswer(text.split(" "));

  expect(isRight(build, answer("wenn es regnet bleibe ich"))).toBe(true);
  expect(isRight(build, answer("ich bleibe wenn es regnet"))).toBe(true);
  expect(isRight(build, answer("ich bleibe wenn regnet es"))).toBe(false);
  expect(rightSentences(build, answer("ich bleibe wenn es regnet"))).toEqual({
    first: second, others: [model],
  });
  expect(rightSentences(build, answer("es wenn regnet bleibe ich"))).toEqual({
    first: model, others: [second],
  });
  expect(endMarkOf(build)).toBe(".");
  expect(placedParts(buildAnswer(["zu Hause", "bin"]))).toEqual(["zu Hause", "bin"]);
});

test("placed parts get a capital letter in first place, and a comma in a pair that needs it", () => {
  const show = (text: string, exercise = build) =>
    shownParts(exercise, text ? text.split(" ") : []).join(" ");

  // While the user builds, and in both orders of the clauses.
  expect(show("")).toBe("");
  expect(show("wenn es regnet")).toBe("Wenn es regnet");
  expect(show("wenn es regnet bleibe")).toBe("Wenn es regnet, bleibe");
  expect(show("wenn es regnet bleibe ich")).toBe("Wenn es regnet, bleibe ich");
  expect(show("ich bleibe wenn es regnet")).toBe("Ich bleibe, wenn es regnet");
  // Without the part after it, the comma goes again.
  expect(show("ich bleibe")).toBe("Ich bleibe");
  expect(show("ich bleibe es")).toBe("Ich bleibe es");

  // A wrong order has a comma only where a pair fits.
  expect(show("es wenn regnet ich bleibe")).toBe("Es wenn regnet ich bleibe");
  expect(show("es regnet bleibe wenn ich")).toBe("Es regnet, bleibe, wenn ich");

  const inserted = {
    ...build,
    right: ["ich | nehme, | wenn | er | nicht | kommt, | Taxis."],
  };
  expect(show("ich nehme wenn er nicht kommt Taxis", inserted)).toBe(
    "Ich nehme, wenn er nicht kommt, Taxis",
  );
  expect(show("über uns", { ...build, right: ["wir | reden | über | uns."] })).toBe("Über uns");
});

test("the next tip is the next one that is not done, then the first of the list", () => {
  const tips = ["a", "b", "c", "d"].map((slug) => ({ slug }));
  const next = (slug: string, ...done: string[]) =>
    nextTip(tips, slug, Object.fromEntries(done.map((tip) => [tip, "2026-12-24"])))?.slug;
  expect(next("b", "b")).toBe("c");
  expect(next("b", "b", "c")).toBe("d");
  expect(next("d", "d", "a")).toBe("b");
  expect(next("b", "a", "b", "c", "d")).toBeUndefined();
  expect(next("b", "a", "c", "d")).toBeUndefined();
});
