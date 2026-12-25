import { act, fireEvent, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { Card } from "../../src/b1/card";
import { emptyProgress } from "../../src/progress/progress";
import progressV3 from "../fixtures/progress-v3.json";
import { seededRandom } from "../fixtures/random";
import { DECKS, KEY, reload, saved, type Language, type Tab } from "./cards";

// The word game with the real words, on the way through the real pages. No test
// names a word, so that a correction of the content never breaks them.

vi.mock("../../src/analytics");

const CARDS = DECKS.flatMap(({ cards }) => cards);

beforeEach(() => {
  localStorage.clear();
  vi.stubEnv("TZ", "Europe/Berlin");
  // The clock stands still until a test moves it. Timers are real.
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-25T10:00") });
  vi.spyOn(Math, "random").mockImplementation(seededRandom(1));
  vi.spyOn(console, "error");
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
});

afterEach(() => {
  expect(console.error).not.toHaveBeenCalled();
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const TEXTS = {
  en: { game: "Word game", start: "Start", right: "Right!", lost: "This was the word", score: "4 / 5 words", again: "Play again", switch: "Türkçe", toLesson: "Try 5 questions" },
  tr: { game: "Kelime oyunu", start: "Başla", right: "Doğru!", lost: "Kelime buydu", score: "4 / 5 kelime", again: "Tekrar oyna", switch: "English", toLesson: "5 soruyla dene" },
};
const NEXT = /^(Next|See the result|Devam|Sonucu gör)$/;

const h2 = (tab: Tab) => tab.main().querySelector("h2")!.textContent!;
const wordOf = ({ de }: Card) => de.replace(/^sich /, "");
const withArticle = ({ article, de }: Card) => (article ? `${article} ${de}` : de);
/** The letters of a word as they stand on the keys and in the boxes. */
const onKeys = (word: string) =>
  [...word].map((letter) => (letter === "ß" ? letter : letter.toLocaleUpperCase("de")));
const keys = (tab: Tab) => [...tab.main().querySelectorAll("[role=group] button")];
const boxes = (tab: Tab) =>
  [...tab.main().querySelectorAll("h2 ~ [aria-hidden] > .grid")].map((box) => box.textContent);
/** By the first letter, because a used key also says if it was right. */
const tapKey = (tab: Tab, letter: string) =>
  tab.click(keys(tab).find((key) => key.textContent!.startsWith(letter))!);

/** The card that is asked, by its meaning and the number of letters. */
function cardOnScreen(tab: Tab, language: Language): Card {
  const cards = CARDS.filter(
    (card) => card[language] === h2(tab) && wordOf(card).length === boxes(tab).length,
  );
  expect(cards, h2(tab)).toHaveLength(1);
  return cards[0];
}

/** Ends the word on screen, checks what is shown then, and returns its card. */
function play(tab: Tab, language: Language, isSolved = true, card = cardOnScreen(tab, language)) {
  const letters = onKeys(wordOf(card));
  const others = keys(tab)
    .map((key) => key.textContent![0])
    .filter((letter) => !letters.includes(letter));
  for (const letter of isSolved ? new Set(letters) : others.slice(0, 6)) tapKey(tab, letter);

  expect(boxes(tab), card.id).toEqual(letters);
  const end = tab.main().querySelector("section")!.textContent!;
  expect(end).toContain(TEXTS[language][isSolved ? "right" : "lost"]);
  expect(end).toContain(withArticle(card));
  expect(end).toContain(card.exampleDe);
  expect(end).toContain(language === "tr" ? card.exampleTr : card.exampleEn);
  const [next, ...more] = tab.main().querySelectorAll("button"); // much faster than by role
  expect(next.textContent).toMatch(NEXT);
  expect(more).toEqual([]);
  tab.click(next);
  return card;
}
const playRound = (tab: Tab, language: Language) =>
  Array.from({ length: 5 }, () => play(tab, language).id);

async function follow(tab: Tab, name: string, to: string, root: Element = tab.main()) {
  tab.click(within(root as HTMLElement).getByRole("link", { name }));
  await waitFor(() => expect(tab.router.state.location.pathname).toBe(to));
}

test.each<[Language, Language]>([["tr", "en"], ["en", "tr"]])(
  "a round in %s with a switch to %s, a card session, and a lesson in between",
  async (language, other) => {
    const texts = TEXTS[language];
    const base = `/${language}/b1`;
    const tab = await reload(base);
    await follow(tab, texts.game, `${base}/game`);
    tab.press(texts.start);
    const first = play(tab, language);
    const second = play(tab, language, false);

    // The third word in the other language, with one letter from before.
    const third = cardOnScreen(tab, language);
    tapKey(tab, onKeys(wordOf(third))[0]);
    const open = boxes(tab);
    await follow(tab, texts.switch, `/${other}/b1/game`, tab.root);
    expect(boxes(tab)).toEqual(open);
    expect(play(tab, other)).toBe(third);
    await follow(tab, TEXTS[other].switch, `${base}/game`, tab.root);
    const fourth = cardOnScreen(tab, language);
    expect(localStorage.getItem(KEY)).toBeNull();

    // Then a card session and a lesson, both left in the middle.
    const deck = `${base}/cards/${DECKS[0].id}`;
    await tab.goTo(deck);
    tab.click(tab.main().querySelector(".sticky-bar button")!);
    const [rated] = tab.rate("good");
    const nextCard = tab.main().querySelector("article")!.textContent;
    const progress = saved();
    expect(Object.keys(progress.cards)).toEqual([rated]);
    const lesson = `${base}/lessons/satzbau`;
    await tab.goTo(lesson);
    tab.press(texts.toLesson);
    const exercise = h2(tab);

    // The round goes on at the fourth word.
    await tab.goTo(base);
    await follow(tab, texts.game, `${base}/game`);
    expect(play(tab, language)).toBe(fourth);
    const round = [first, second, third, fourth, play(tab, language)];
    expect(h2(tab)).toBe(texts.score);
    const rows = [...tab.main().querySelectorAll("li:has(p[lang=de])")].map((row) =>
      [...row.querySelectorAll("p")].map((text) => text.textContent),
    );
    expect(rows).toEqual(round.map((card) => [withArticle(card), card[language]]));

    // Other words. Only the rated one could come again, because it is not new now.
    tab.press(texts.again);
    const again = playRound(tab, language).filter((id) => id !== rated);
    expect(round.filter(({ id }) => again.includes(id))).toEqual([]);

    // The card session and the lesson are where they were, and nothing else is saved.
    await tab.goTo(deck);
    expect(tab.main().querySelector("article")!.textContent).toBe(nextCard);
    await tab.goTo(lesson);
    expect(h2(tab)).toBe(exercise);
    expect(saved()).toEqual(progress);
  },
);

/** Words that suit the game for sure. */
const PLAIN = CARDS.filter(({ de }) => /^[A-Z][a-z]{4,8}$/.test(de)).map(({ id }) => id);
const started = (ids: string[]) =>
  Object.fromEntries(ids.map((id) => [id, { box: 1, due: "2026-12-30" }]));

test("a new user gets new words, and others in the next round", async () => {
  const tab = await reload("/en/b1/game");
  tab.press("Start");
  const first = playRound(tab, "en");
  tab.press("Play again");
  expect(new Set([...first, ...playRound(tab, "en")]).size).toBe(10);
  expect(localStorage.getItem(KEY)).toBeNull();
});

test("a user with 3 started words gets them first in every round, and 2 new ones", async () => {
  const three = PLAIN.slice(0, 3);
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), cards: started(three) }));
  const tab = await reload("/en/b1/game");
  tab.press("Start");
  const first = playRound(tab, "en");
  tab.press("Play again");
  const second = playRound(tab, "en");
  for (const round of [first, second]) {
    expect(round.slice(0, 3).sort()).toEqual([...three].sort());
  }
  expect(new Set([...first, ...second]).size).toBe(7);
});

test("with much progress, only started words come, and every number stays as it was", async () => {
  const cards = { ...progressV3.cards, ...started(PLAIN.slice(0, 12)) };
  // Of version 3, because the game must not even save the new version.
  const raw = JSON.stringify({ ...progressV3, cards });
  localStorage.setItem(KEY, raw);
  const tab = await reload("/en");
  const home = tab.text();
  const before = await tab.numbers();

  await tab.goTo("/en/b1/game");
  tab.press("Start");
  const words = playRound(tab, "en");
  tab.press("Play again");
  words.push(...playRound(tab, "en"));
  expect(new Set(words).size).toBe(10);
  expect(words.filter((id) => !(id in cards))).toEqual([]);

  expect(await tab.numbers()).toEqual(before);
  await tab.goTo("/en");
  expect(tab.text()).toBe(home);
  expect(localStorage.getItem(KEY)).toBe(raw);
});

/** The names of the events since the last `mockClear`. */
async function events() {
  const { track } = await import("../../src/analytics");
  return vi.mocked(track).mock.calls.map(([name]) => name);
}

test("a second tap on the letter that ends the last word sends nothing", async () => {
  const tab = await reload("/en/b1/game");
  vi.mocked((await import("../../src/analytics")).track).mockClear();
  tab.press("Start");
  for (let word = 1; word < 5; word++) play(tab, "en");
  const letters = [...new Set(onKeys(wordOf(cardOnScreen(tab, "en"))))];
  for (const letter of letters) tapKey(tab, letter);
  const round = ["word_game_started", "word_game_completed"];
  expect(await events()).toEqual(round);

  // At once: on the real keyboard, this letter and all others, and with a finger
  // where a new button is now.
  for (const key of [letters.at(-1), ..."abcdefghijklmnopqrstuvwxyz"]) {
    fireEvent.keyDown(document.activeElement!, { key });
  }
  const next = within(tab.main()).getByRole("button", { name: "See the result" });
  fireEvent.click(next, { detail: 1 });
  expect(next.isConnected).toBe(true);
  expect(await events()).toEqual(round);
  tab.press("See the result");
  expect(await events()).toEqual(round);
});

test("after a reload in a round, only the first letter of the new round sends an event", async () => {
  let tab = await reload("/en/b1/game");
  tab.press("Start");
  play(tab, "en");
  tapKey(tab, "E");

  tab = await reload("/en/b1/game");
  vi.mocked((await import("../../src/analytics")).track).mockClear();
  fireEvent.keyDown(tab.main(), { key: "e" }); // no word is asked
  tab.press("Start");
  expect(await events()).toEqual([]);
  tapKey(tab, "E");
  expect(await events()).toEqual(["word_game_started"]);
  tapKey(tab, "N");
  expect(await events()).toEqual(["word_game_started"]);
});

test("every word of the game can be solved with the keys on the screen", async () => {
  const tab = await reload("/en/b1/game");
  // One long round with all of them, in place of 64 rounds.
  const { gameWord } = await import("../../src/b1/game");
  const { startGame } = await import("../../src/b1/game-session");
  const cards = CARDS.filter(({ de }) => gameWord(de));
  expect(cards.length).toBeGreaterThan(300);
  act(() => startGame(cards.map(({ id }) => id)));
  for (const card of cards) {
    expect(h2(tab)).toBe(card.en);
    play(tab, "en", true, card);
  }
  expect(h2(tab)).toBe(`${cards.length} / ${cards.length} words`);
});
