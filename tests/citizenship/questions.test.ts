import { expect, test } from "vitest";
import { STATE_CODES } from "../../src/citizenship/question";
import { questionsFor } from "../../src/citizenship/questions";
import { createCatalog } from "../fixtures/questions";

const all = createCatalog();
const general = all.slice(0, 300);

test.each(STATE_CODES)("%s: general questions, then its own 10", (state) => {
  const questions = questionsFor(all, state);
  expect(questions.slice(0, 300)).toEqual(general);
  expect(questions.slice(300).map(({ id }) => id)).toEqual(
    Array.from(
      { length: 10 },
      (_, index) => `${state}-${String(index + 1).padStart(3, "0")}`,
    ),
  );
});

test("without a state, only general questions", () => {
  expect(questionsFor(all, null)).toEqual(general);
});
