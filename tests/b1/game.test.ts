import { expect, test } from "vitest";
import { ALL_CARDS } from "../../src/b1/decks";
import {
  capital, chooseWords, gameWord, letterOf, LETTERS, MAX_WRONG, stateOf, WORDS,
} from "../../src/b1/game";
import { seededRandom } from "../fixtures/random";

const SUITABLE = ALL_CARDS.filter(({ de }) => gameWord(de));
const BOX = { box: 1, due: "2026-12-24" } as const;
const card = (id: string, de = "Antrag") => ({ id, de });
const ids = (count: number, name: string) =>
  Array.from({ length: count }, (_, index) => `${name}-${index}`);

test.each([
  ["Antrag", "Antrag"],
  ["übernachten", "übernachten"],
  ["Größe", "Größe"],
  ["sich anmelden", "anmelden"],
  ["Post", "Post"],
  ["Gewerkschaft", "Gewerkschaft"], // 12 letters
  ["Tür", null],
  ["Staatsangehörigkeit", null],
  ["zum Arzt gehen", null],
  ["sich Mühe geben", null],
  ["E-Mail", null],
])("the part of %s to guess is %s", (de, word) => {
  expect(gameWord(de)).toBe(word);
});

test("most cards suit the game, the others are phrases, long, or short (D61)", () => {
  expect(SUITABLE.length / ALL_CARDS.length).toBeGreaterThan(0.8);
  expect(SUITABLE.some(({ de }) => de.startsWith("sich "))).toBe(true);
  for (const { de } of ALL_CARDS.filter((card) => !SUITABLE.includes(card))) {
    const word = de.replace(/^sich /, "");
    expect(/[^\p{L}]/u.test(word) || word.length > 12 || word.length < 4, de).toBe(true);
  }
});

test("every suitable card can be solved with the 30 letters, and is shown right", () => {
  for (const { de } of SUITABLE) {
    const word = gameWord(de)!;
    const letters = [...new Set(word.toLowerCase())];
    expect(LETTERS).toEqual(expect.arrayContaining(letters));
    expect(stateOf(word, letters)).toEqual({ wrong: 0, end: "solved" });
    expect(stateOf(word, letters.slice(1)).end).toBeNull();
  }
  expect(LETTERS).toHaveLength(30);
});

test.each(["tr", "en"] as const)(
  "no two suitable cards look the same on the screen (%s)",
  (language) => {
    const looks = SUITABLE.map((card) =>
      [card[language].toLowerCase(), card.pos, gameWord(card.de)!.length, card.de.startsWith("sich ")].join("|"),
    );
    expect(new Set(looks).size).toBe(looks.length);
  },
);

test("words that were started come first, new ones only fill up", () => {
  const started = ids(3, "old");
  const cards = [...ids(20, "new"), ...started].map((id) => card(id));
  const saved = Object.fromEntries(started.map((id) => [id, BOX]));
  for (let seed = 0; seed < 20; seed++) {
    const words = chooseWords(cards, saved, [], seededRandom(seed));
    expect(new Set(words).size).toBe(WORDS);
    expect(words.slice(0, 3).sort()).toEqual(started);
  }
});

test("the last round comes back only if there is nothing else of its kind", () => {
  const started = ids(8, "old");
  const cards = [...ids(20, "new"), ...started].map((id) => card(id));
  const saved = Object.fromEntries(started.map((id) => [id, BOX]));
  const last = started.slice(0, 5);
  const words = chooseWords(cards, saved, last, seededRandom(1));
  expect(words.slice(0, 3).sort()).toEqual(started.slice(5));
  expect(last).toEqual(expect.arrayContaining(words.slice(3)));

  // Exactly 5 started words: the same again (P18).
  const five = Object.fromEntries(last.map((id) => [id, BOX]));
  expect(chooseWords(cards, five, last, seededRandom(2)).sort()).toEqual(last);

  // Only new ones: five others.
  const fresh = chooseWords(cards, {}, ids(5, "new"), seededRandom(3));
  expect(fresh.filter((id) => ids(5, "new").includes(id))).toEqual([]);
});

test("cards that do not suit are left out, and the choice differs", () => {
  const cards = [card("phrase", "zum Arzt gehen"), card("short", "Tür"), ...ids(30, "new").map((id) => card(id))];
  const saved = { phrase: BOX, short: BOX };
  const rounds = [1, 2, 3].map((seed) => chooseWords(cards, saved, [], seededRandom(seed)));
  expect(rounds.flat()).not.toContain("phrase");
  expect(rounds.flat()).not.toContain("short");
  expect(new Set(rounds.map(String)).size).toBe(3);
});

test.each([
  ["a", "a"], ["A", "a"], ["Ä", "ä"], ["ß", "ß"], ["ẞ", "ß"],
  ["ı", "i"], ["İ", "i"], ["I", "i"], ["i", "i"],
  ["ş", null], ["1", null], [" ", null], ["Enter", null], ["Tab", null], ["Dead", null], ["", null],
])("the key %s is the letter %s", (key, letter) => {
  expect(letterOf(key)).toBe(letter);
});

test("capital letters for the screen, but no new letter for ß", () => {
  expect(["i", "ü", "ß"].map(capital)).toEqual(["I", "Ü", "ß"]);
});

test("the state of a word", () => {
  expect(stateOf("Äpfel", ["a"])).toEqual({ wrong: 1, end: null }); // not the same as "ä"
  expect(stateOf("Größe", ["s", "g", "ß"])).toEqual({ wrong: 1, end: null });
  expect(stateOf("Kaffee", ["k", "a", "f", "e"])).toEqual({ wrong: 0, end: "solved" });
  const wrong = [..."bcdghi"];
  expect(wrong).toHaveLength(MAX_WRONG);
  expect(stateOf("Kaffee", wrong.slice(1))).toEqual({ wrong: 5, end: null });
  expect(stateOf("Kaffee", wrong)).toEqual({ wrong: 6, end: "lost" });
  // The last open letter after 5 wrong ones.
  expect(stateOf("Kaffee", [...wrong.slice(1), "k", "a", "f", "e"]).end).toBe("solved");
});
