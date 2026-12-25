import { expect, test } from "vitest";
import { DECKS } from "../../src/b1/decks";

// The rules of D63 for the second example, on the real cards. The validation script
// checks its form, but not which form of the word it shows.

const CARDS = DECKS.flatMap(({ cards }) => cards);

/** Nouns whose plural exists, but sounds made up in an everyday sentence. */
const PLURAL_NOT_SHOWN = {
  "einkaufen-028": "Qualität: people speak of quality in general",
  "einkaufen-034": "Garantie: 'drei Jahre Garantie' has no plural",
  "freizeit-015": "Eintritt: the price or the entry, in the singular",
  "gesellschaft-026": "Mehrheit: a vote has one",
  "menschen-038": "Stimmung: a place has one at a time",
  "reisen-017": "Ankunft: one arrival per journey",
  "reisen-037": "Aussicht: 'mit Aussicht', and the plural means chances",
  "reisen-040": "Zoll: the office, and the plural means the taxes",
  "wohnen-014": "Erdgeschoss: a building has one",
  "wohnen-038": "Umgebung: a place has one",
};

const NOT_IN_THE_PAST = {
  "einkaufen-032": "sich leisten: the past is said with 'konnte', so the verb stays in the infinitive",
};

const marksOf = (marked: string) => [...marked.matchAll(/\[(.+?)\]/g)].map(([, word]) => word);

test("the second example shows the plural of a noun, except for the agreed ones", () => {
  const without = CARDS.filter(
    ({ plural, second }) =>
      // With "n" in the dative: "nach drei Umzügen".
      plural && !marksOf(second.marked).some((word) => [plural, `${plural}n`].includes(word)),
  );
  expect(without.map(({ id }) => id).sort()).toEqual(Object.keys(PLURAL_NOT_SHOWN));
});

test("the second example of a verb is in the past, except for the agreed one", () => {
  const without = CARDS.filter(({ forms, second }) => {
    if (!forms) return false;
    const [preterite, perfect] = forms.split(", ");
    const past = [perfect.split(" ").at(-1)!, preterite.split(" ")[0]];
    return !marksOf(second.marked).join(" ").split(" ").some((word) => past.includes(word));
  });
  expect(without.map(({ id }) => id).sort()).toEqual(Object.keys(NOT_IN_THE_PAST));
});

test("no example comes twice, in any language", () => {
  for (const sentences of [
    CARDS.flatMap((card) => [card.exampleDe, card.second.marked.replace(/[[\]]/g, "")]),
    CARDS.flatMap((card) => [card.exampleTr, card.second.tr]),
    CARDS.flatMap((card) => [card.exampleEn, card.second.en]),
  ]) {
    expect(sentences.filter((text, index) => sentences.indexOf(text) !== index)).toEqual([]);
  }
});
