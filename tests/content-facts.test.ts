import { expect, test } from "vitest";
import catalog from "../content/citizenship/questions.json";
import { ALL_CARDS } from "../src/b1/decks";
import { STATE_CODES } from "../src/citizenship/question";
import { FACTS, questionTotal } from "../src/content-facts";

test("the facts are those of the content", () => {
  expect(FACTS.firstQuestion).toEqual(catalog.find(({ id }) => id === "gen-006"));
  expect(FACTS.generalCount).toBe(
    catalog.filter(({ scope }) => scope === "general").length,
  );
  for (const code of STATE_CODES) {
    expect(FACTS.stateCount).toBe(
      catalog.filter(({ state }) => state === code).length,
    );
  }
  expect([...FACTS.cardIds].sort()).toEqual(ALL_CARDS.map(({ id }) => id).sort());
});

test("the total depends on the state", () => {
  expect(questionTotal(null)).toBe(300);
  expect(questionTotal("be")).toBe(310);
});
