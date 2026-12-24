import { expect, test } from "vitest";
import catalog from "../content/citizenship/questions.json";
import { compareTips } from "../scripts/content-facts";
import { ALL_CARDS, DECKS } from "../src/b1/decks";
import { TIPS } from "../src/b1/tips";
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

test("the facts have the title of every deck", () => {
  expect(Object.keys(FACTS.deckTitles)).toHaveLength(DECKS.length);
  for (const { id, title } of DECKS) {
    expect(FACTS.deckTitles[id]).toEqual({ tr: title.tr, en: title.en });
  }
});

test("the facts have a summary of every tip, sorted by group and order", () => {
  expect(FACTS.tips.length).toBeGreaterThan(0);
  expect(FACTS.tips).toHaveLength(TIPS.length);
  for (const summary of FACTS.tips) {
    const { slug, group, order, title, description } = TIPS.find(
      (tip) => tip.slug === summary.slug,
    )!;
    expect(summary).toEqual({ slug, group, order, title, description });
  }
  expect(FACTS.tips).toEqual([...FACTS.tips].sort(compareTips));
});

test("the group counts more than the order", () => {
  const cases = { group: "cases", order: 1 } as const;
  const verbs = { group: "verbs", order: 9 } as const;
  const first = { group: "sentences", order: 20 } as const;
  const earlierVerbs = { group: "verbs", order: 3 } as const;
  expect([cases, verbs, first, earlierVerbs].sort(compareTips)).toEqual([
    first, earlierVerbs, verbs, cases,
  ]);
});

test("the total depends on the state", () => {
  expect(questionTotal(null)).toBe(300);
  expect(questionTotal("be")).toBe(310);
});
