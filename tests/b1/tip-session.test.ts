import { act, renderHook } from "@testing-library/react";
import { expect, test } from "vitest";
import {
  answerTipExercise,
  nextTipExercise,
  startTipSession,
  useTipSession,
} from "../../src/b1/tip-session";

test("a second answer or a second \"Next\" for the same exercise changes nothing", () => {
  startTipSession("eins", 5);
  const { result } = renderHook(() => useTipSession("eins"));

  act(nextTipExercise); // no answer yet
  expect(result.current).toMatchObject({ position: 0, answers: [] });

  act(() => {
    expect(answerTipExercise("a")).toBe(true);
    expect(answerTipExercise("b")).toBe(false);
  });
  expect(result.current).toMatchObject({ position: 0, answers: ["a"] });

  act(() => {
    nextTipExercise();
    nextTipExercise();
  });
  expect(result.current).toMatchObject({ position: 1, answers: ["a"] });
});
