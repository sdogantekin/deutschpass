import { expect, test } from "vitest";
import catalog from "../content/citizenship/questions.json";
import { compareTips } from "../scripts/content-facts";
import { ALL_CARDS, DECKS } from "../src/b1/decks";
import { mixDecks, selectCards } from "../src/b1/selection";
import { TIPS } from "../src/b1/tips";
import { STATE_CODES } from "../src/citizenship/question";
import { CARD_IDS, FACTS, questionTotal } from "../src/content-facts";
import { seededRandom } from "./fixtures/random";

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
});

test("the facts have every deck with its cards, in the same order, but no texts of cards", () => {
  expect(FACTS.decks.length).toBeGreaterThan(0);
  expect(FACTS.decks).toEqual(
    DECKS.map(({ id, order, title: { tr, en }, cards }) => ({
      id, order, title: { tr, en }, cards: cards.map((card) => ({ id: card.id })),
    })),
  );
  expect(CARD_IDS).toEqual(ALL_CARDS.map(({ id }) => ({ id })));
});

test("a mixed session has the same cards from the facts as from the decks", () => {
  const saved = Object.fromEntries(
    CARD_IDS.filter((_, index) => index % 7 === 0 || index < 9).map(({ id }, index) => [
      id, { box: 1 as const, due: `2026-12-${10 + (index % 20)}` },
    ]),
  );
  const session = (cards: { id: string }[]) =>
    selectCards(cards, saved, 10, "2026-12-24", seededRandom(3));
  const { due, fresh } = session(mixDecks(FACTS.decks, saved));
  expect({ due, fresh }).toEqual(session(mixDecks(DECKS, saved)));
  expect(due.length).toBeGreaterThan(5);
  expect(fresh).toHaveLength(10);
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
