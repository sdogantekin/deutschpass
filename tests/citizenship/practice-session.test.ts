import { expect, test } from "vitest";
import { summaryOf } from "../../src/citizenship/practice-session";
import { createCatalog } from "../fixtures/questions";

test("the summary counts correct, wrong, and unanswered questions", () => {
  // The correct answer is number % 4.
  const session = {
    questionIds: ["gen-004", "gen-001", "be-002", "gen-003"],
    answers: [0, 3, 2, null],
    position: 4,
    state: "be" as const,
  };
  expect(summaryOf(session, createCatalog())).toEqual({
    correct: 2,
    wrong: 1,
    unanswered: 1,
  });
});
