import { act, cleanup, createEvent, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import progressV3 from "../fixtures/progress-v3.json";
import { createDeck } from "../fixtures/cards";

const track = vi.hoisted(() => vi.fn());
vi.mock("../../src/analytics", () => ({ track }));

// Invented meanings, so that each word is known by its number.
const WORDS = ["Größe", "sich anmelden", "Kaffee", "übernachten", "Antrag", "Brot", "Zeitung", "Schule", "Lampe", "Fenster", "zum Arzt gehen"];
const DECK = createDeck("eins", 1, WORDS.length);
DECK.cards = DECK.cards.map(({ article, ...card }, index) => ({
  ...card,
  de: WORDS[index],
  ...(/^[A-Z]/.test(WORDS[index]) ? { article } : { pos: "verb" as const }),
  tr: `anlam ${index}`,
  en: `meaning ${index}`,
}));
vi.mock("../../src/b1/decks", () => ({
  DECKS: [DECK],
  ALL_CARDS: DECK.cards,
  findDeck: () => undefined,
}));

const KEY = "deutschpass.progress";
const URL = "/en/b1/game";

beforeEach(() => {
  localStorage.clear();
  track.mockClear();
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** Opens the page with a new copy of the app, like a new visit. */
async function open(url = URL) {
  cleanup();
  vi.resetModules();
  const { openApp } = await import("../app");
  return openApp(url);
}

const main = () => screen.getByRole("main");
const click = (name: string | RegExp) =>
  fireEvent.click(within(main()).getByRole("button", { name }));
const clue = () => screen.getByRole("heading", { level: 2 });
const card = () =>
  DECK.cards.find(({ tr, en }) => [tr, en].includes(clue().textContent!))!;
const letters = () => [...new Set(card().de.replace("sich ", "").toLowerCase())];
const wrongLetters = () => [..."qxyjcvw"].filter((letter) => !letters().includes(letter)).slice(0, 6);
const type = (key: string, init = {}) =>
  fireEvent.keyDown(document.activeElement!, { key, ...init });
const boxes = () =>
  [...main().querySelectorAll("h2 ~ [aria-hidden] > .grid")].map((box) => box.textContent);
const status = () => main().querySelector("p[role=status]")!.textContent; // not the storage notice
const hearts = () => main().querySelectorAll(".fill-red").length;
const events = () => track.mock.calls;
const next = () => click(/^(Next|See the result)$/);

/** Ends the word on the screen. */
function end(isSolved = true) {
  for (const letter of isSolved ? letters() : wrongLetters()) type(letter);
}
/** A whole round. Returns the ids of its cards. */
function play(results = [true, true, true, true, true]) {
  return results.map((isSolved) => {
    const { id } = card();
    end(isSolved);
    next();
    return id;
  });
}

test("a round: start, five words, the result, and a new round with other words", async () => {
  await open();
  expect(main().textContent).toContain("Look at the meaning and find the German word, letter by letter.");
  expect(events()).toEqual([]);
  click("Start");
  expect(document.activeElement).toBe(clue());
  expect(events()).toEqual([]);

  const cards = play([true, false, true, false, true]);
  expect(new Set(cards).size).toBe(5);
  expect(cards).not.toContain("eins-011"); // a phrase
  expect(clue().textContent).toBe("3 / 5 words");
  expect(document.activeElement).toBe(clue());
  expect(main().textContent).toContain("Nice, you got most of them.");
  const rows = within(main()).getAllByRole("listitem").slice(-5);
  expect(rows.map((row) => /^(Right|Wrong)/.exec(row.textContent!)![0])).toEqual([
    "Right", "Wrong", "Right", "Wrong", "Right",
  ]);
  const wrong = [cards[1], cards[3]];
  const round = [["word_game_started", {}], ["word_game_completed", { cards, wrong }]];
  expect(events()).toEqual(round);

  click("Play again");
  expect(events()).toEqual(round);
  const others = play();
  expect(others.filter((id) => cards.includes(id))).toEqual([]);
  expect(main().textContent).toContain("Great, you got them all!");
  expect(events().slice(2)).toEqual([
    ["word_game_started", {}],
    ["word_game_completed", { cards: others, wrong: [] }],
  ]);
});

test("a letter opens all its boxes, and a wrong one costs a heart", async () => {
  await open();
  click("Start");
  while (card().de !== "Kaffee") {
    end();
    next();
    if (within(main()).queryByRole("button", { name: "Play again" })) click("Play again");
  }
  expect(boxes()).toEqual(["", "", "", "", "", ""]);
  expect(hearts()).toBe(6);
  // Nothing is found yet, so only the length is read out, also after a wrong letter.
  const spoken = () => main().querySelector("h2 + p")!.textContent;
  expect(spoken()).toBe("6 letters");
  click("Q");
  expect(spoken()).toBe("6 letters");

  click("F");
  expect(boxes()).toEqual(["", "", "F", "F", "", ""]);
  expect(status()).toBe("F: right, place: 3, 4");
  expect(hearts()).toBe(5);
  click("Ä");
  expect(status()).toBe("Ä: wrong, tries left: 4");
  expect(hearts()).toBe(4);
  expect(main().textContent).toContain("Tries left: 4");

  // Used keys stay in place, say what they were, and cost nothing.
  const used = within(main()).getByRole("button", { name: "Ä Wrong" });
  expect(used.getAttribute("aria-disabled")).toBe("true");
  fireEvent.click(used);
  click("F Right");
  expect(hearts()).toBe(4);
  expect(spoken()).toBe("6 letters: blank, blank, F, F, blank, blank");
});

test("the end of a word shows the word, the example, and its translation", async () => {
  await open();
  click("Start");
  while (card().de !== "sich anmelden") {
    end();
    next();
    if (within(main()).queryByRole("button", { name: "Play again" })) click("Play again");
  }
  expect(boxes()).toHaveLength(8);
  const missing = wrongLetters();
  missing.slice(0, 5).forEach((letter) => type(letter));
  type("a");
  expect(within(main()).queryByRole("button", { name: "Next" })).toBeNull();
  type(missing[5]);
  expect(document.activeElement!.textContent).toBe("This was the word sich anmelden");
  expect(boxes().join("")).toBe("ANMELDEN");
  expect(hearts()).toBe(0);
  expect(main().textContent).toContain("Das ist ein erfundenes Wort.");
  expect(main().textContent).toContain("This is an invented word.");
  expect(within(main()).queryByRole("button", { name: "B" })).toBeNull();

  // The word is over: no letter counts any more.
  const before = main().innerHTML;
  type("n");
  expect(main().innerHTML).toBe(before);
});

test("the kind of word is shown, but no label for other kinds", async () => {
  await open();
  click("Start");
  expect(main().textContent).toMatch(/Noun|Verb/);
  const kinds = DECK.cards.map(({ pos }) => pos);
  DECK.cards.forEach((each) => (each.pos = "other"));
  await open();
  click("Start");
  expect(main().textContent).not.toMatch(/Noun|Verb|other/i); // nor the key of the text
  const described = clue().getAttribute("aria-describedby")!.split(" ");
  expect(described.filter((id) => document.getElementById(id))).toHaveLength(2);
  DECK.cards.forEach((each, index) => (each.pos = kinds[index]));
});

test("a solved noun gets its article, and the ß stays small", async () => {
  await open();
  click("Start");
  while (card().de !== "Größe") {
    end();
    next();
    if (within(main()).queryByRole("button", { name: "Play again" })) click("Play again");
  }
  click("S"); // not the same as "ß"
  expect(hearts()).toBe(5);
  for (const name of ["G", "R", "Ö", "ß", "E"]) click(name);
  expect(document.activeElement!.textContent).toBe("Right! das Größe");
  expect(boxes()).toEqual(["G", "R", "Ö", "ß", "E"]);
});

test("the real keyboard: only plain letters count", async () => {
  await open();
  click("Start");
  type("a", { ctrlKey: true });
  type("a", { metaKey: true });
  type("a", { altKey: true });
  type("a", { repeat: true });
  for (const key of ["Tab", "Enter", " ", "1", "ş", "Shift"]) type(key);
  expect(status()).toBe("");
  expect(events()).toEqual([]);

  type("İ");
  expect(status()).toMatch(/^I: /);
  type("ı");
  type("I", { shiftKey: true });
  expect(6 - hearts()).toBe(letters().includes("i") ? 0 : 1);
  expect(events()).toEqual([["word_game_started", {}]]);

  // Not outside of the game.
  const count = within(main()).getAllByRole("button", { name: /Right|Wrong/ }).length;
  fireEvent.keyDown(document.body, { key: "x" });
  expect(within(main()).getAllByRole("button", { name: /Right|Wrong/ })).toHaveLength(count);
});

test("the round goes on in the other language, and after leaving the page", async () => {
  const router = await open();
  click("Start");
  const { id, tr, en } = card();
  type("e");
  const shown = boxes();
  const left = hearts();

  await act(() => router.navigate("/tr/b1/game"));
  expect(clue().textContent).toBe(tr);
  expect(boxes()).toEqual(shown);
  expect(hearts()).toBe(left);
  expect(screen.getByRole("group", { name: "Harfler" })).toBeDefined();

  await act(() => router.navigate("/en/b1"));
  fireEvent.click(within(main()).getByRole("link", { name: "Play" }));
  await waitFor(() => expect(router.state.location.pathname).toBe(URL));
  expect(clue().textContent).toBe(en);
  expect(card().id).toBe(id);
  expect(boxes()).toEqual(shown);
  expect(events()).toEqual([["word_game_started", {}]]);
});

test("the real keyboard goes on working after a language switch and after coming back", async () => {
  const router = await open();
  expect(document.activeElement).toBe(document.body); // nothing on a first load
  click("Start");
  type("e");

  const switchTo = screen.getByRole("link", { name: "TR Türkçe" });
  switchTo.focus();
  fireEvent.click(switchTo);
  await waitFor(() => expect(router.state.location.pathname).toBe("/tr/b1/game"));
  await waitFor(() => expect(document.activeElement).toBe(clue()));
  type("q");
  expect(status()).toMatch(/^Q: yanlış/);

  await act(() => router.navigate("/tr/b1"));
  await act(() => router.navigate("/tr/b1/game"));
  type("x");
  expect(status()).toMatch(/^X: yanlış/);
});

test("several keys before one render are all counted, and start the round once", async () => {
  await open();
  click("Start");
  const target = document.activeElement!;
  act(() => {
    for (const key of ["q", "x", "q"]) {
      target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
    }
  });
  expect(hearts()).toBe(4);
  expect(events()).toEqual([["word_game_started", {}]]);
});

test("an old result does not come back, but the next round knows its words", async () => {
  const router = await open();
  click("Start");
  const cards = play();
  await act(() => router.navigate("/tr/b1/game"));
  expect(clue().textContent).toBe("5 / 5 kelime");

  await act(() => router.navigate("/tr/b1"));
  fireEvent.click(within(main()).getByRole("link", { name: "Oyna" }));
  await waitFor(() => expect(router.state.location.pathname).toBe("/tr/b1/game"));
  expect(events()).toHaveLength(2);
  click("Başla");
  expect(cards).not.toContain(card().id);
});

test("a reload begins anew", async () => {
  await open();
  click("Start");
  type("e");
  await open();
  expect(within(main()).getByRole("button", { name: "Start" })).toBeDefined();
});

test("started words come first, and nothing is saved", async () => {
  const box = { box: 2, due: "2026-12-30" };
  const cards = Object.fromEntries(
    ["eins-002", "eins-004", "eins-006", "eins-008", "eins-010"].map((id) => [id, box]),
  );
  const raw = JSON.stringify({ ...progressV3, version: 4, tips: {}, cards });
  localStorage.setItem(KEY, raw);
  const write = vi.spyOn(Storage.prototype, "setItem");
  await open();
  click("Start");
  expect(play([true, false, true, true, true]).sort()).toEqual(Object.keys(cards));
  click("Play again");
  expect(play([true, true, true, true, false]).sort()).toEqual(Object.keys(cards)); // P18
  expect(write).not.toHaveBeenCalled();
  expect(localStorage.getItem(KEY)).toBe(raw);
});

/** A click by touch or mouse, `ms` on the clock of the page. */
function tap(element: Element, detail: number, ms: number) {
  const event = createEvent.click(element, { detail });
  Object.defineProperty(event, "timeStamp", { value: ms });
  fireEvent(element, event);
}
const button = (name: string | RegExp) => within(main()).getByRole("button", { name });

test("double taps skip nothing and send nothing twice, but quick taps on keys count", async () => {
  await open();
  const now = () => new Event("now").timeStamp;
  click("Start");
  const shown = now();

  // The second tap of the start lands on a key.
  tap(button("E"), 1, shown + 200);
  tap(button("E"), 2, shown + 450);
  expect(status()).toBe("");

  const [first, second] = letters().map((letter) => (letter === "ß" ? letter : letter.toUpperCase()));
  tap(button(first), 1, shown + 1000);
  tap(button(new RegExp(`^${first}`)), 2, shown + 1100);
  tap(button(second), 2, shown + 1200);
  expect(button(`${first} Right`)).toBeDefined();
  expect(button(`${second} Right`)).toBeDefined();
  expect(hearts()).toBe(6);
  expect(events()).toEqual([["word_game_started", {}]]);

  // The tap that ends the word, and its second one on "Next".
  const id = card().id;
  letters().forEach((letter) => type(letter));
  tap(button("Next"), 1, now() + 100);
  expect(card().id).toBe(id);
  tap(button("Next"), 1, now() + 500);
  expect(card().id).not.toBe(id);
});

test("the box on German B1 sends no event, and the home page has none", async () => {
  await open("/en/b1");
  const link = within(main()).getByRole("link", { name: "Play" });
  expect(link.getAttribute("href")).toBe(URL);
  fireEvent.click(link);
  expect(events()).toEqual([]);
  await open("/en");
  expect(main().textContent).not.toContain("Word game");
});
