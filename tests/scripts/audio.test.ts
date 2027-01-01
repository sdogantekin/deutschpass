import { describe, expect, test } from "vitest";
import { cardRecordings, textRecordings, validateAudio } from "../../scripts/audio";
import { createDeck } from "../fixtures/cards";

const { cards } = createDeck("eins", 1);
const wanted = cardRecordings(cards);
const index = Object.fromEntries(
  Object.entries(wanted).map(([name, recording]) => [name, { ...recording, seconds: 1 }]),
);
const names = Object.keys(wanted);
const files = names.map((name) => `${name}.m4a`);
const check = (own: unknown = index, found = files) => validateAudio("cards", wanted, own, found);

test("a card has three recordings, with its article and without brackets", () => {
  const card = { ...cards[0], article: "die" as const, de: "Miete" };
  card.second = { ...card.second, marked: "Die [Mieten] steigen." };
  expect(cardRecordings([card])).toEqual({
    [`${card.id}-word`]: { text: "die Miete", voice: "Kore" },
    [`${card.id}-example`]: { text: card.exampleDe, voice: "Kore" },
    [`${card.id}-second`]: { text: "Die Mieten steigen.", voice: "Kore" },
  });
});

test("a word for people is read in both forms", () => {
  const card = { ...cards[0], article: "der" as const, de: "Vermieter", feminine: "Vermieterin" };
  expect(cardRecordings([card])[`${card.id}-word`].text).toBe("der Vermieter, die Vermieterin");
});

test("dots between two words are read as a comma", () => {
  const card = { ...cards[0], article: undefined, de: "einerseits ... andererseits" };
  expect(cardRecordings([card])[`${card.id}-word`].text).toBe("einerseits, andererseits");
});

test("only texts to listen to, each with a voice", () => {
  const paragraphs = [{ de: "Eins." }, { de: "Zwei." }];
  const text = { slug: "radiotipp-fenster", kind: "listen", paragraphs };
  expect(textRecordings([text, { ...text, slug: "brief", kind: "read" }])).toEqual({
    "radiotipp-fenster": { text: "Eins.\n\nZwei.", voice: "Aoede" },
  });
  expect(() => textRecordings([{ ...text, slug: "neu" }])).toThrow("neu has no voice");
});

describe("validateAudio", () => {
  test("a deck with all recordings, or with none", () => {
    expect(check()).toEqual([]);
    expect(check({}, [])).toEqual([]);
    expect(check(index, [...files, ".DS_Store"])).toEqual([]);
  });

  test("a changed card, and another voice", () => {
    const own = {
      ...index,
      [names[0]]: { ...index[names[0]], text: "alt" },
      [names[1]]: { ...index[names[1]], voice: "Leda" },
    };
    expect(check(own)).toEqual([
      `audio/cards/${names[0]}: the recording is outdated`,
      `audio/cards/${names[1]}: the recording is outdated`,
    ]);
  });

  test("a file that is missing in a deck with recordings", () => {
    const own = Object.fromEntries(Object.entries(index).slice(1));
    expect(check(own, files.slice(1))).toEqual([
      `audio/cards/${names[0]}: the recording is missing`,
    ]);
    expect(check(index, files.slice(1))).toContain(
      `audio/cards/${names[0]}: is in the index, but has no file`,
    );
  });

  test("a file without an entry, without a length, or of a card that is gone", () => {
    const own = Object.fromEntries(Object.entries(index).slice(1));
    expect(check(own)).toEqual([`audio/cards/${names[0]}: the recording is outdated`]);
    expect(check({ ...index, [names[0]]: wanted[names[0]] })).toEqual([
      `audio/cards/${names[0]}: the recording has no length`,
    ]);
    expect(check(index, [...files, "eins-999-word.m4a"])).toEqual([
      "audio/cards/eins-999-word: the recording belongs to nothing",
    ]);
  });

  test("every text to listen to needs one", () => {
    const text = { slug: "radiotipp-fenster", kind: "listen", paragraphs: [{ de: "Eins." }] };
    expect(validateAudio("texts", textRecordings([text]), {}, [])).toEqual([
      "audio/texts/radiotipp-fenster: the recording is missing",
    ]);
  });
});
