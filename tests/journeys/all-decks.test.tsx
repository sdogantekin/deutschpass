import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { RATINGS, type Card, type Rating } from "../../src/b1/card";
import { emptyProgress } from "../../src/progress/progress";
import { seededRandom } from "../fixtures/random";
import { backOf, DECKS, frontOf, KEY, reload, saved, type Tab } from "./cards";

// Every real card, on the real page. These tests must not name a card or a
// word, so that a correction of the content never breaks them.

vi.mock("../../src/analytics");

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 23, 14, 30) });
  vi.spyOn(Math, "random").mockImplementation(seededRandom(1));
  vi.spyOn(console, "error");
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
});

afterEach(() => {
  expect(console.error).not.toHaveBeenCalled();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const NOTES = {
  en: { singular: "No plural", plural: "Plural only" },
  tr: { singular: "Çoğulu yok", plural: "Yalnızca çoğul" },
};
const PARTS_OF_SPEECH = {
  en: { noun: "Noun", verb: "Verb", adj: "Adjective", adv: "Adverb", phrase: "Phrase", other: "Other" },
  tr: { noun: "İsim", verb: "Fiil", adj: "Sıfat", adv: "Zarf", phrase: "Kalıp", other: "Diğer" },
};
const RATING_TEXTS = {
  en: ["No", "Hard", "Yes", "Easy"],
  tr: ["Hayır", "Zor", "Evet", "Kolay"],
};
const PLURAL = { en: "Plural", tr: "Çoğul" };

const textsOf = (element: Element, selector: string) =>
  [...element.querySelectorAll(selector)].map((part) => part.textContent);
const textsIn = (element: Element, language: string) => textsOf(element, `[lang=${language}]`);

/** The text of the app around the content. The content may have any word, also "null". */
function textAroundContent(article: Element): string {
  const copy = article.cloneNode(true) as Element;
  copy.querySelectorAll("[lang]").forEach((content) => content.replaceWith(" "));
  return copy.textContent!;
}

/** Shows the answer, compares both sides with the deck file, and returns the card. */
function checkCard(tab: Tab, language: "tr" | "en"): Card {
  const article = tab.main().querySelector("article")!;
  const frontOnScreen = textsIn(article, "de");
  expect(textsIn(article, language)).toEqual([]);

  tab.showAnswer();
  const id = tab.cardId();
  const card = DECKS.flatMap(({ cards }) => cards).find((card) => card.id === id)!;
  const front = frontOf(card);
  expect(frontOnScreen).toEqual(front);
  const around = textAroundContent(article);
  for (const only of ["singular", "plural"] as const) {
    expect(around.includes(NOTES[language][only])).toBe(card.only === only);
  }
  expect(around.startsWith(PARTS_OF_SPEECH[language][card.pos])).toBe(true);
  const labels = [...article.querySelectorAll("span")].map((span) => span.textContent);
  expect(labels.includes(PLURAL[language])).toBe(card.plural !== undefined);
  expect(textsIn(article, "de")).toEqual([
    ...backOf(card),
    card.exampleDe,
    card.second.marked.replace(/[[\]]/g, ""),
  ]);
  expect(textsIn(article, language)).toEqual(
    language === "tr"
      ? [card.tr, card.exampleTr, card.second.tr]
      : [card.en, card.exampleEn, card.second.en],
  );
  // The marked words of both examples are bold, and no bracket is left on the card.
  const marked = [card.exampleMarked, card.second.marked].map((text) =>
    [...text.matchAll(/\[(.+?)\]/g)].map(([, word]) => word),
  );
  const examples = [...article.querySelectorAll("p[lang=de]")];
  expect(examples.map((example) => textsOf(example, "b"))).toEqual(marked);
  expect(article.textContent).not.toMatch(/[[\]]/);
  // Only the answer, for every box: no days any more (D63).
  expect(tab.ratingButtons().map((button) => button.textContent)).toEqual(RATING_TEXTS[language]);
  expect(around).not.toMatch(/\b(undefined|null)\b|\{\{|pages\./);
  return card;
}

const all = DECKS.flatMap(({ id }) => [
  { id, language: "tr" as const },
  { id, language: "en" as const },
]);

test.each(all)("$id in $language: every card can be shown and rated", async ({ id, language }) => {
  const deck = DECKS.find((deck) => deck.id === id)!;
  const url = `/${language}/b1/cards/${id}`;
  // In one language all cards are due, in the other all are new.
  const isNew = language === "tr";
  const before = isNew
    ? {}
    : Object.fromEntries(deck.cards.map(({ id }) => [id, { box: 2, due: "2026-12-23" }]));
  localStorage.setItem(
    KEY,
    JSON.stringify({ ...emptyProgress(), cards: before }),
  );

  const shown: string[] = [];
  while (shown.length < deck.cards.length) {
    const tab = await reload(url);
    expect(tab.main().querySelector("h1")!.textContent).toBe(deck.title[language]);
    tab.click(tab.main().querySelector(".sticky-bar button")!);
    const left = deck.cards.length - shown.length;
    const count = Math.min(isNew ? 10 : 40, left); // at most 40 due cards (D40)
    for (let index = 0; index < count; index++) {
      const { id } = checkCard(tab, language);
      // Not Again, which brings the card back. New cards must not be due again
      // before the last day, so they are all Easy.
      const ratings: Rating[] = isNew ? ["easy"] : ["hard", "good", "easy"];
      tab.click(tab.ratingButtons()[RATINGS.indexOf(ratings[index % ratings.length])]);
      shown.push(id);
    }
    expect(tab.main().querySelector("article")).toBeNull();
    const texts = [...tab.main().querySelectorAll("h2 ~ p")].map((p) => p.textContent);
    expect(texts).toContainEqual(expect.stringMatching(new RegExp(`: ${count} (kart|cards?)$`)));
    vi.setSystemTime(Date.now() + 24 * 3_600_000);
  }

  const ids = deck.cards.map((card) => card.id);
  expect([...shown].sort()).toEqual([...ids].sort());
  if (isNew) expect(shown).toEqual(ids);
  expect(Object.keys(saved().cards).sort()).toEqual([...ids].sort());
});
