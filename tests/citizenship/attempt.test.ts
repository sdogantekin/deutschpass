import { expect, test } from "vitest";
import {
  abandonedEvent,
  completedEvent,
  countUnanswered,
  isTimeOver,
  mistakesOf,
} from "../../src/citizenship/attempt";
import type { ExamAttempt } from "../../src/progress/progress";
import { createCatalog } from "../fixtures/questions";

const all = createCatalog(); // the correct answer is number % 4
const attempt: ExamAttempt = {
  startedAt: 1_800_000_000_000,
  state: "be",
  questionIds: ["gen-004", "gen-001", "gen-002", "be-003"],
  answers: [0, null, 0, 1],
  score: 1,
  durationSec: 61,
};

test("wrong and unanswered questions keep their position in the exam", () => {
  const { wrong, unanswered } = mistakesOf(attempt, all);
  expect(wrong.map((m) => [m.question.id, m.position, m.chosen])).toEqual([
    ["gen-002", 2, 0],
    ["be-003", 3, 1],
  ]);
  expect(unanswered.map((m) => [m.question.id, m.position])).toEqual([
    ["gen-001", 1],
  ]);
  expect(countUnanswered(attempt)).toBe(1);
});

test("questions that no longer exist are skipped", () => {
  const rest = all.filter(({ id }) => id !== "gen-002");
  expect(mistakesOf(attempt, rest).wrong.map((m) => m.position)).toEqual([3]);
});

test("the time is over only at 3600 seconds", () => {
  expect(isTimeOver({ ...attempt, durationSec: 3599 })).toBe(false);
  expect(isTimeOver({ ...attempt, durationSec: 3600 })).toBe(true);
});

test("events have exactly the planned properties", () => {
  expect(completedEvent(attempt)).toEqual({
    score: 1,
    passed: false,
    duration_sec: 61,
    unanswered: 1,
  });
  expect(completedEvent({ ...attempt, score: 17 }).passed).toBe(true);

  const exam = { ...attempt, flagged: [], position: 0 };
  expect(abandonedEvent(exam, attempt.startedAt + 61_999)).toEqual({
    answered_count: 3,
    elapsed_sec: 61,
  });
});
