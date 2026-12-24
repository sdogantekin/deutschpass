import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { Card } from "../../src/b1/card";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import { createDeck } from "../fixtures/cards";

const { decks } = vi.hoisted(() => ({
  decks: [] as import("../../src/b1/card").DeckFile[],
}));

vi.mock("../../src/analytics");
vi.mock("../../src/b1/decks", () => ({
  DECKS: decks,
  get ALL_CARDS() {
    return decks.flatMap(({ cards }) => cards);
  },
  findDeck: (id: string) => decks.find((deck) => deck.id === id),
}));

const KEY = "deutschpass.progress";
const TODAY = "2026-03-10";
const URL = "/en/b1/cards/eins";

let track: typeof import("../../src/analytics").track;
let user: UserEvent;

beforeEach(() => {
  localStorage.clear();
  decks.splice(0, decks.length, createDeck("eins", 1, 3), createDeck("zwei", 2, 2));
  decks[0].title = { tr: "Ekmek & tereyağı", en: "Bread & butter", de: "Eins" };
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(`${TODAY}T12:00`) });
  user = userEvent.setup();
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.doUnmock("../../src/b1/selection");
});

/** Opens the page with a new copy of the app, like a real page load. */
async function open(url = URL) {
  cleanup();
  vi.resetModules();
  ({ track } = await import("../../src/analytics"));
  vi.mocked(track).mockClear();
  const { openApp } = await import("../app");
  return openApp(url);
}

const save = (progress: Partial<Progress>) =>
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
const saved = (): Progress => JSON.parse(localStorage.getItem(KEY)!);
/** The last one: "Your first words" can be above the message that today is done. */
const heading = () => screen.getAllByRole("heading", { level: 2 }).at(-1)!;
/** What a screen reader says about the card: its text and the texts above it. */
const cardText = () => {
  const above = heading()
    .getAttribute("aria-describedby")!
    .split(" ")
    .map((id) => document.getElementById(id)!.textContent);
  return `${above.join(" ")} ${heading().textContent}`.replace(/\s+/g, " ");
};
const article = () => document.querySelector("article")!;
const back = () => screen.queryByRole("heading", { level: 3 });
const button = (name: string | RegExp) => screen.getByRole("button", { name });
/** Not a double click: the clock moves on. */
const wait = (ms = 1000) => vi.setSystemTime(Date.now() + ms);
const press = (name: string | RegExp) => {
  wait();
  return user.click(button(name));
};
/** Opens the first deck from the list, like a user who leaves the report. */
async function reopenDeck() {
  wait();
  await user.click(screen.getByRole("link", { name: "See all decks" }));
  wait();
  await user.click(document.querySelector("a[href='/en/b1/cards/eins']")!);
}
/** The button of a start screen that is not done for today. Its texts have their own test. */
const START = /^(Start with|Study|İlk|Bugünkü|\d+ yeni kelime çalış)/;
const events = () => vi.mocked(track).mock.calls;
const otherTabSaves = (progress: Partial<Progress>) =>
  act(() => {
    save(progress);
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });

/** Only this card is left to do. */
function onlyCard(card: Partial<Card>) {
  decks[0].cards = [{ ...decks[0].cards[0], ...card }];
}

test("a whole session: events, saved ratings, focus, progress, and report", async () => {
  save({
    cards: { "eins-002": { box: 3, due: TODAY } },
    newCardLimit: 5,
  });
  await open();
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "Bread & butter",
  );
  expect(button("Study today's 3 cards")).toBeDefined();
  expect(track).not.toHaveBeenCalled();

  await press(START);
  expect(events()).toEqual([
    ["flashcard_session_started", { deck_id: "eins", due_count: 1, new_count: 2, beyond_goal: false }],
  ]);
  // The due card comes first.
  expect(cardText()).toBe(
    "Cards finished: 0 of 3. Noun das Wort eins-002 Plural die Wörter eins-002",
  );
  expect(article().textContent).not.toContain("Cards finished");
  expect(document.activeElement).toBe(heading());
  expect(screen.queryByRole("button", { name: /^Not remembered/ })).toBeNull();
  expect(document.querySelector("article")!.textContent).not.toMatch(
    /invented word|erfundenes/,
  );

  await press("Show answer");
  expect(document.activeElement).toBe(back());
  expect(back()!.textContent).toBe("Meaning: invented word");
  expect(heading().textContent).toContain("das Wort eins-002");
  expect(article().querySelector("p[lang=de]")!.textContent).toBe(
    "Das ist ein erfundenes Wort.",
  );
  expect(screen.getByText("This is an invented word.").lang).toBe("en");
  expect(
    within(screen.getByRole("group", { name: "Did you remember the meaning?" }))
      .getAllByRole("button")
      .map(({ textContent }) => textContent),
  ).toEqual([
    "Not remembered again in this session",
    "Hard again in 7 days",
    "Remembered again in 14 days",
    "Very easy again in 30 days",
  ]);

  await press(/^Remembered/);
  expect(saved().cards["eins-002"]).toEqual({ box: 4, due: "2026-03-24" });
  expect(events().at(-1)).toEqual([
    "flashcard_rated",
    { deck_id: "eins", rating: "good", is_new: false },
  ]);
  expect(document.activeElement).toBe(heading());
  expect(cardText()).toMatch(/^Cards finished: 1 of 3\. .*eins-001/);

  await press("Show answer");
  await press(/^Not remembered/);
  expect(saved().cards["eins-001"]).toEqual({ box: 1, due: "2026-03-11" });
  expect(events().at(-1)).toEqual([
    "flashcard_rated",
    { deck_id: "eins", rating: "again", is_new: true },
  ]);
  expect(cardText()).toMatch(/^Cards finished: 1 of 3\. .*eins-003/);

  await press("Show answer");
  await press(/^Very easy/);
  expect(events()).toHaveLength(4);

  // The repeat: no event for the rating, and it is saved as Again.
  expect(cardText()).toMatch(
    /^Cards finished: 2 of 3\. You are repeating this card\. .*eins-001/,
  );
  await press("Show answer");
  expect(button(/^Very easy/).textContent).toBe("Very easy again tomorrow");
  await press(/^Not remembered/);
  expect(events()).toHaveLength(4);
  expect(cardText()).toMatch(/^Cards finished: 2 of 3\./);
  await press("Show answer");
  wait(500);
  await press(/^Very easy/);
  expect(saved().cards["eins-001"]).toEqual({ box: 1, due: "2026-03-11" });
  expect(saved().cardDay).toEqual({ day: TODAY, newCards: 2, streak: 1 });
  expect(events().slice(4)).toEqual([
    [
      "flashcard_session_completed",
      { deck_id: "eins", cards_reviewed: 3, duration_sec: 10, next_step: "practice" },
    ],
  ]);

  expect(document.activeElement).toBe(heading());
  expect(heading().textContent).toBe("Session finished");
  expect(screen.getByText("Bread & butter: 3 cards")).toBeDefined();
  expect(
    screen.getByRole("link", { name: "See all decks" }).getAttribute("href"),
  ).toBe("/en/b1");

  await reopenDeck();
  expect(heading().textContent).toBe("Done for today");
  expect(events()).toHaveLength(5);
});

test("the last card sends its rating before the completion, also with the clock set back", async () => {
  onlyCard({});
  await open();
  await press(START);
  await press("Show answer");
  vi.setSystemTime(new Date(`${TODAY}T11:00`));
  await user.keyboard("3");
  expect(events().slice(1)).toEqual([
    ["flashcard_rated", { deck_id: "eins", rating: "good", is_new: true }],
    [
      "flashcard_session_completed",
      { deck_id: "eins", cards_reviewed: 1, duration_sec: 0, next_step: "more_cards" },
    ],
  ]);
});

test.each<[string, Partial<Card>, string[], string[]]>([
  [
    "a noun for a person",
    { article: "der", de: "Tester", plural: "Tester", feminine: "Testerin" },
    ["der Tester", "die Testerin", "die Tester"],
    ["Noun", "Plural"],
  ],
  [
    "a noun without plural",
    { article: "der", de: "Unfug", plural: undefined, only: "singular" },
    ["der Unfug"],
    ["Noun", "No plural"],
  ],
  [
    "a noun without singular",
    { article: "die", de: "Dinger", plural: undefined, only: "plural" },
    ["die Dinger"],
    ["Noun", "Plural only"],
  ],
  [
    "a verb",
    { pos: "verb", article: undefined, plural: undefined, de: "testen", forms: "testete, hat getestet" },
    ["testen"],
    ["Verb"],
  ],
  ...(
    [
      ["adj", "Adjective"],
      ["adv", "Adverb"],
      ["phrase", "Phrase"],
      ["other", "Other"],
    ] as const
  ).map(([pos, label]): [string, Partial<Card>, string[], string[]] => [
    `a card of the type ${pos}`,
    { pos, article: undefined, plural: undefined, de: "testweise" },
    ["testweise"],
    [label],
  ]),
])("the front of %s", async (_, card, german, notes) => {
  onlyCard(card);
  await open();
  await press(START);
  expect(
    [...heading().querySelectorAll('[lang="de"]')].map((e) => e.textContent),
  ).toEqual(german);
  for (const note of notes) {
    expect(within(heading()).getByText(note).closest("[lang=de]")).toBeNull();
  }
  expect(screen.queryByText("testete, hat getestet")).toBeNull();

  await press("Show answer");
  if (card.forms) {
    const forms = screen.getByText(card.forms);
    expect(forms.lang).toBe("de");
    expect(forms.parentElement!.textContent).toBe(`Past tense ${card.forms}`);
  }
  expect(heading().textContent).toContain(german[0]);
});

test("while cards are shown, there is one row on top, and no note about the translation", async () => {
  await open();
  const title = screen.getByRole("heading", { level: 1 });
  expect(title.className).not.toContain("sr-only");
  // The layout in root.tsx looks for this class: then the cards fill the screen.
  const isFull = () => document.querySelector("main .first-screen.card-session") !== null;
  const footerIsBelow = () => document.querySelector("main .first-screen") !== null;
  expect(footerIsBelow()).toBe(true);
  expect(isFull()).toBe(false);
  vi.mocked(window.scrollTo).mockClear();
  await press(START);
  expect(vi.mocked(window.scrollTo).mock.calls).toEqual([[0, 0]]);
  const checkTop = (count: string) => {
    expect(title.textContent).toBe("Bread & butter");
    expect(title.className).toBe("sr-only");
    expect(isFull()).toBe(true);
    const links = within(screen.getByRole("main")).getAllByRole("link");
    expect(links.map(({ textContent }) => textContent)).toEqual(["Back to Deutsch B1"]);
    const row = links[0].parentElement!.parentElement!;
    expect(row.querySelector("span.font-bold")!.textContent).toBe(count);
    expect(row.querySelector("[style]")).not.toBeNull(); // the bar
    expect(screen.getByRole("main").textContent).not.toMatch(/draft|official/i);
  };
  checkTop("0 / 3");
  await press("Show answer");
  checkTop("0 / 3");
  await press(/^Remembered/);
  checkTop("1 / 3");

  // The report has its title again.
  await user.keyboard(" 3 3");
  expect(heading().textContent).toBe("Session finished");
  expect(isFull()).toBe(false);
  expect(footerIsBelow()).toBe(true);
  expect(title.className).not.toContain("sr-only");
});

/** jsdom has no layout: the card ends at `cardEnd`, the buttons start at 460. */
function layOut(cardEnd: number, meaningTop: number) {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.matches("article")) return new DOMRect(0, 100, 300, cardEnd - 100);
    if (this.matches("h3")) return new DOMRect(0, meaningTop, 300, 30);
    if (this.matches(".sticky-bar")) return new DOMRect(0, 460, 300, 150);
    return new DOMRect();
  });
}

test.each([
  ["that fits does not scroll", 450, 200, []],
  ["that is too long scrolls to its end", 500, 200, [[0, 48]]],
  ["that is much too long keeps the meaning in view", 900, 200, [[0, 192]]],
])("a back %s, and the next card starts at the top", async (_, cardEnd, meaningTop, scrolls) => {
  await open();
  await press(START);
  layOut(cardEnd, meaningTop);
  vi.mocked(window.scrollBy).mockClear();
  await press("Show answer");
  expect(vi.mocked(window.scrollBy).mock.calls).toEqual(scrolls);

  vi.mocked(window.scrollTo).mockClear();
  await press(/^Remembered/);
  expect(vi.mocked(window.scrollTo).mock.calls).toEqual([[0, 0]]);
  expect(document.activeElement).toBe(heading());
});

test("each rating has its own color", async () => {
  await open();
  await press(START);
  await press("Show answer");
  const colors = () =>
    within(screen.getByRole("group"))
      .getAllByRole("button")
      .map(({ className }) => /\btext-(\w+)$/.exec(className)![1]);
  expect(colors()).toEqual(["wrong", "orange", "correct", "blue"]);

  // The hard words again: red and green.
  await user.keyboard("1 3 3 3");
  wait();
  await press(/hard word/i);
  await press("Show answer");
  expect(colors()).toEqual(["wrong", "correct"]);
});

test("in a round of the hard words too, each card starts at the top", async () => {
  await open();
  await press(START);
  await user.keyboard(" 1 1 3 3 3");
  const top = vi.mocked(window.scrollTo).mockClear();
  await press(/hard word/i);
  expect(top.mock.calls).toEqual([[0, 0]]);
  await press("Show answer");
  await press(/^Remembered/);
  expect(back()).toBeNull();
  expect(top.mock.calls).toEqual([[0, 0], [0, 0]]);
});

test("only a repeated card says so on the card", async () => {
  await open();
  await press(START);
  const note = () => within(article()).queryByText("You are repeating this card.");
  await user.keyboard(" 1");
  expect(note()).toBeNull();
  await user.keyboard(" 3 3"); // now the first card again
  expect(note()).not.toBeNull();
  await press("Show answer");
  expect(note()).not.toBeNull();
});

test("the keys: space shows the answer, 1 to 4 rate it", async () => {
  await open();
  await user.keyboard(" 1");
  expect(heading().textContent).toBe("Your first words");
  expect(track).not.toHaveBeenCalled();

  await press(START);
  await user.keyboard("3");
  expect(localStorage.getItem(KEY)).toBeNull(); // not flipped yet
  await user.keyboard(" ");
  expect(document.activeElement).toBe(back());
  await user.keyboard(" 05x");
  expect(back()).not.toBeNull();

  await user.keyboard("4");
  expect(saved().cards).toEqual({ "eins-001": { box: 3, due: "2026-03-17" } });
  await user.keyboard(" 1 2 1 4 2");
  expect(Object.keys(saved().cards)).toHaveLength(3);
  expect(heading().textContent).toBe("Session finished");
  const sent = events().length;
  await user.keyboard(" 1234");
  expect(heading().textContent).toBe("Session finished");
  expect(events()).toHaveLength(sent);
});

test("held keys and keys with a modifier do nothing", async () => {
  await open();
  await press(START);
  const key = (init: KeyboardEventInit) => fireEvent.keyDown(document.activeElement!, init);

  // False: the page does not scroll.
  expect(key({ key: " ", repeat: true })).toBe(false);
  for (const modifier of ["ctrlKey", "metaKey", "altKey", "shiftKey"]) {
    expect(key({ key: " ", [modifier]: true })).toBe(true);
  }
  expect(back()).toBeNull();

  expect(key({ key: " " })).toBe(false);
  expect(key({ key: " ", repeat: true })).toBe(false);
  key({ key: "2", repeat: true });
  for (const modifier of ["ctrlKey", "metaKey", "altKey", "shiftKey"]) {
    key({ key: "2", [modifier]: true });
  }
  expect(back()).not.toBeNull();
  expect(localStorage.getItem(KEY)).toBeNull();
});

test("the keys work only while the focus is on the title or the card", async () => {
  await open();
  await press(START);
  const elsewhere = [
    document.body,
    screen.getByRole("main"),
    screen.getByRole("link", { name: /^Back to/ }),
    screen.getByRole("link", { name: "Türkçe" }),
  ];
  for (const element of elsewhere) {
    expect(fireEvent.keyDown(element, { key: " " })).toBe(true);
  }
  expect(back()).toBeNull();

  await press("Show answer");
  for (const element of elsewhere) fireEvent.keyDown(element, { key: "3" });
  expect(localStorage.getItem(KEY)).toBeNull();

  // A click on the text of the card brings the focus back.
  wait();
  await user.click(screen.getByRole("link", { name: "Türkçe" }));
  wait();
  await user.click(screen.getByText("Bu uydurma bir kelime."));
  await user.keyboard("3");
  expect(Object.keys(saved().cards)).toEqual(["eins-001"]);
});

test("a key acts once when a button has the focus", async () => {
  await open();
  await press(START);
  button("Show answer").focus();
  await user.keyboard(" ");
  expect(back()).not.toBeNull();

  // Space on a focused rating button chooses this rating.
  button(/^Hard/).focus();
  await user.keyboard(" ");
  expect(events().at(-1)![1]).toMatchObject({ rating: "hard" });
  expect(back()).toBeNull();
  expect(heading().textContent).toContain("eins-002");

  button("Show answer").focus();
  await user.keyboard("{Enter}");
  button(/^Hard/).focus();
  await user.keyboard("1");
  expect(events()).toHaveLength(3);
  expect(events().at(-1)![1]).toMatchObject({ rating: "again" });
});

test("a click on the card shows the answer, but never turns it back or rates it", async () => {
  await open();
  await press(START);
  // Only an extra: assistive technology and the Tab key use the button.
  expect(article().getAttribute("role")).toBeNull();
  expect(article().getAttribute("tabindex")).toBeNull();

  wait();
  await user.click(screen.getByText("Noun"));
  expect(document.activeElement).toBe(back());
  const scroll = vi.mocked(window.scrollBy).mockClear();
  const focus = vi.spyOn(HTMLElement.prototype, "focus");
  for (const element of [article(), heading(), back()!]) {
    wait();
    fireEvent.click(element, { detail: 1 }); // no mouse down, which moves the focus
    expect(back()).not.toBeNull();
  }
  expect(scroll).not.toHaveBeenCalled();
  expect(focus).not.toHaveBeenCalled();
  expect(localStorage.getItem(KEY)).toBeNull();
  expect(events()).toHaveLength(1);

  // The next card shows its front, and the click works again.
  await press(/^Remembered/);
  expect(back()).toBeNull();
  wait();
  await user.click(article());
  expect(back()).not.toBeNull();
});

test("selecting text on the card does not show the answer", async () => {
  await open();
  await press(START);
  wait();
  window.getSelection()!.selectAllChildren(heading());
  fireEvent.click(article(), { detail: 1 });
  expect(back()).toBeNull();

  window.getSelection()!.removeAllRanges();
  fireEvent.click(article(), { detail: 1 });
  expect(back()).not.toBeNull();
});

test.each([
  ["double click", 2],
  ["double tap", 1],
])("a %s never shows an answer or rates by accident on the card", async (_, detail) => {
  const router = await open();
  const second = (element: Element) => {
    wait(150);
    fireEvent.click(element, { detail });
  };
  wait();
  fireEvent.click(button(START), { detail: 1 });
  second(article());
  expect(back()).toBeNull();

  wait();
  fireEvent.click(heading(), { detail: 1 });
  expect(back()).not.toBeNull();
  for (const rating of within(screen.getByRole("group")).getAllByRole("button")) {
    second(rating);
    wait(-150);
  }
  expect(localStorage.getItem(KEY)).toBeNull();

  wait();
  fireEvent.click(button(/^Remembered/), { detail: 1 });
  second(article());
  expect(back()).toBeNull();
  expect(Object.keys(saved().cards)).toHaveLength(1);

  // The first tap can be on the link that opens the page.
  await act(() => router.navigate("/en/b1"));
  wait();
  fireEvent.click(screen.getByRole("link", { name: "Bread & butter" }), {
    detail: 1,
  });
  await screen.findByRole("button", { name: "Show answer" });
  second(article());
  expect(back()).toBeNull();
});

// Phones can report both taps with detail 1.
test.each([
  ["double click", 2],
  ["double tap", 1],
])("the second click of a %s does nothing", async (_, detail) => {
  onlyCard({});
  await open();
  const first = (name: string | RegExp) => {
    wait();
    fireEvent.click(button(name), { detail: 1 });
    wait(150);
  };

  first(START);
  fireEvent.click(button("Show answer"), { detail });
  expect(back()).toBeNull();
  expect(events()).toHaveLength(1);

  first("Show answer");
  for (const rating of within(screen.getByRole("group")).getAllByRole("button")) {
    fireEvent.click(rating, { detail });
  }
  expect(localStorage.getItem(KEY)).toBeNull();

  first(/^Not remembered/);
  fireEvent.click(button("Show answer"), { detail });
  expect(back()).toBeNull();
  expect(events()).toHaveLength(2);

  first("Show answer");
  first(/^Remembered/);
  fireEvent.click(button("Practice the hard word again"), { detail });
  // Also a link of the footer can be under the finger now.
  for (const name of ["See all decks", "About"]) {
    const link = screen.getByRole("link", { name });
    expect(fireEvent.click(link, { detail })).toBe(false);
  }
  expect(heading().textContent).toBe("Session finished");
  expect(events()).toHaveLength(3);
});

test("a double click on a rating rates only one card", async () => {
  await open();
  await press(START);
  await press("Show answer");
  wait();
  await user.dblClick(button(/^Remembered/));
  expect(Object.keys(saved().cards)).toEqual(["eins-001"]);
  expect(events()).toHaveLength(2);
  expect(back()).toBeNull();
});

const laterOn = (...ids: string[]): Progress["cards"] =>
  Object.fromEntries(ids.map((id) => [id, { box: 2, due: "2026-03-13" }]));
const GOAL_REACHED = { day: TODAY, newCards: 10, streak: 1 };

test("all cards started and nothing due: no button, but a way back to the decks", async () => {
  save({ cards: laterOn("eins-001", "eins-002", "eins-003"), cardDay: GOAL_REACHED });
  const router = await open();
  expect(heading().textContent).toBe("Done for today");
  expect(screen.getByText(/^You have started all cards in this deck/)).toBeDefined();
  expect(screen.queryByText(/goal/)).toBeNull();
  expect(within(screen.getByRole("main")).queryByRole("button")).toBeNull();

  wait();
  await user.click(screen.getByRole("link", { name: "See all decks" }));
  expect(router.state.location.pathname).toBe("/en/b1");
  expect(track).not.toHaveBeenCalled();
});

test.each([
  [
    "/tr/b1/cards/eins",
    "Bugünkü kartların tamam!",
    "Bugünkü yeni kelimeler sonraki günlerde tekrar gelir.",
    "3 yeni kelime daha çalış",
    "Bütün desteleri gör",
  ],
  [
    "/en/b1/cards/eins",
    "You have finished today's cards!",
    "Today's new words will come back on later days.",
    "Study 3 more new words",
    "See all decks",
  ],
])("%s: with the goal reached, more new words are offered", async (...args) => {
  const [url, title, text, more, link] = args;
  save({ cardDay: GOAL_REACHED });
  await open(url);
  expect(heading().textContent).toBe(title);
  expect(screen.getByText(text)).toBeDefined();
  expect(screen.getByRole("link", { name: link })).toBeDefined();
  expect(track).not.toHaveBeenCalled();

  await press(more);
  expect(events()).toEqual([
    ["flashcard_session_started", { deck_id: "eins", due_count: 0, new_count: 3, beyond_goal: true }],
  ]);
  expect(document.activeElement).toBe(heading());
  expect(heading().textContent).toContain("eins-001");
});

test.each([
  ["en", "You have finished today's new words!", "Study today's card", "You have finished today's cards!"],
  ["tr", "Bugünkü yeni kelimelerin tamam!", "Bugünkü kartı çalış", "Bugünkü kartların tamam!"],
])("/%s: with the goal reached and a due card in another deck, not all cards are done", async (language, words, start, all) => {
  const due = { "zwei-001": { box: 1, due: TODAY } } as const;
  save({ cards: { ...laterOn("eins-001"), ...due }, cardDay: GOAL_REACHED });
  await open(`/${language}/b1/cards/eins`);
  expect(heading().textContent).toBe(words);
  otherTabSaves({ cards: laterOn("eins-001", "zwei-001"), cardDay: GOAL_REACHED });
  expect(heading().textContent).toBe(all);
  // Due in this deck: the button instead of a message.
  otherTabSaves({ cards: { "eins-001": { box: 1, due: TODAY } }, cardDay: GOAL_REACHED });
  expect(screen.queryByRole("heading", { level: 2 })).toBeNull();
  expect(button(start)).toBeDefined();
});

test("10 more new words, again and again, until the deck has none left", async () => {
  decks[0] = createDeck("eins", 1, 21);
  save({ cardDay: GOAL_REACHED });
  await open();
  for (const [name, count] of [
    ["Study 10 more new words", 10],
    ["Study 10 more new words", 10],
    ["Study 1 more new word", 1],
  ] as const) {
    const sent = events().length;
    await press(name);
    expect(events().slice(sent)).toEqual([
      ["flashcard_session_started", { deck_id: "eins", due_count: 0, new_count: count, beyond_goal: true }],
    ]);
    await user.keyboard(" 3".repeat(count));
    expect(heading().textContent).toBe("Session finished");
    await reopenDeck();
  }
  expect(heading().textContent).toBe("Done for today");
  expect(Object.keys(saved().cards)).toHaveLength(21);
  expect(saved().cardDay).toEqual({ day: TODAY, newCards: 31, streak: 1 });
  expect(saved().newCardLimit).toBe(10);
});

test("after a reload in the middle of extra cards, a full 10 is offered again", async () => {
  decks[0] = createDeck("eins", 1, 20);
  save({ cardDay: GOAL_REACHED });
  await open();
  await press("Study 10 more new words");
  await user.keyboard(" 3 3");
  await open();
  expect(heading().textContent).toBe("You have finished today's cards!");
  expect(button("Study 10 more new words")).toBeDefined();
});

test("a first session with the whole goal is not beyond it", async () => {
  decks[0] = createDeck("eins", 1, 12);
  await open();
  await press(START);
  expect(events()).toEqual([
    ["flashcard_session_started", { deck_id: "eins", due_count: 0, new_count: 10, beyond_goal: false }],
  ]);
});

test("a session up to the goal takes only what is left of it", async () => {
  save({ cardDay: { ...GOAL_REACHED, newCards: 8 } });
  await open();
  expect(button("Start with the first 2 words")).toBeDefined();
  await press(START);
  expect(events()).toEqual([
    ["flashcard_session_started", { deck_id: "eins", due_count: 0, new_count: 2, beyond_goal: false }],
  ]);
});

test("the next day and a higher goal offer a normal start again", async () => {
  save({ cardDay: GOAL_REACHED });
  await open();
  expect(button(/^Study 3 more/)).toBeDefined();
  otherTabSaves({ cardDay: GOAL_REACHED, newCardLimit: 20 });
  expect(button("Start with the first 3 words")).toBeDefined();
  otherTabSaves({ cardDay: GOAL_REACHED, newCardLimit: 5 });
  expect(heading().textContent).toBe("You have finished today's cards!");

  vi.setSystemTime(new Date("2026-03-11T00:00"));
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
  expect(screen.queryByRole("button", { name: /more/ })).toBeNull();
  await press(START);
  expect(events()).toEqual([
    ["flashcard_session_started", { deck_id: "eins", due_count: 0, new_count: 3, beyond_goal: false }],
  ]);
});

/** The bar, the line below it, and what a screen reader reads instead. Null if there is no bar. */
function progressLine() {
  const bar = document.querySelector<HTMLElement>("main [aria-hidden] > [style]");
  if (!bar) return null;
  const [line, spoken] = bar.parentElement!.nextElementSibling!.children;
  expect([line.getAttribute("aria-hidden"), spoken.className]).toEqual(["true", "sr-only"]);
  return [parseFloat(bar.style.width), line.textContent, spoken.textContent];
}
/** Cards of the first deck: `known`, then `due`, then learning ones for later. */
const stages = (known: number, due: number, later: number): Progress["cards"] =>
  Object.fromEntries(
    decks[0].cards.slice(0, known + due + later).map(({ id }, index) => [
      id,
      { box: index < known ? 4 : 2, due: index >= known && index < known + due ? TODAY : "2026-04-01" },
    ]),
  );
const firstWords = () =>
  within(screen.getByRole("main")).queryAllByRole("listitem")
    .filter((item) => item.lang === "de")
    .map((item) => item.textContent);

test.each([
  ["en", "Invented words.", "Your first words", "Start with the first 10 words"],
  ["tr", "Uydurma kelimeler.", "İlk kelimelerin", "İlk 10 kelimeyle başla"],
])("/%s: a new deck shows what it is about, its first words, and no progress", async (language, about, title, start) => {
  decks[0] = createDeck("eins", 1, 40);
  await open(`/${language}/b1/cards/eins`);
  const main = screen.getByRole("main");
  const texts = [about, title, "das Wort eins-001", "das Wort eins-002", "das Wort eins-003", start];
  const places = texts.map((text) => main.textContent!.indexOf(text));
  expect(places).not.toContain(-1);
  expect(places).toEqual([...places].sort((a, b) => a - b));
  expect(heading().textContent).toBe(title);
  expect(firstWords()).toHaveLength(3);
  expect(progressLine()).toBeNull();
  expect(main.textContent).not.toMatch(/40 (words|kelime)|\/ 40/);
  expect(within(main).getAllByRole("button")).toEqual([button(start)]);
});

test("a deck without a description starts with its first words", async () => {
  delete decks[0].description;
  await open();
  expect(heading().textContent).toBe("Your first words");
  expect(screen.getByRole("main").textContent).not.toContain("undefined");
});

test.each([
  ["a new user", {}, 40, START],
  ["one new card left for today", { cardDay: { ...GOAL_REACHED, newCards: 9 } }, 40, START],
  ["a deck with one card", {}, 1, START],
  ["the goal reached", { cardDay: GOAL_REACHED }, 40, "Study 10 more new words"],
] as const)("the first words are the first cards of the session: %s", async (_, progress, size, start) => {
  decks[0] = createDeck("eins", 1, size);
  save(progress);
  await open();
  const words = firstWords();
  await press(start);
  const { new_count: count } = events()[0][1] as { new_count: number };
  expect(words).toHaveLength(Math.min(count, 3));
  for (const word of words) {
    expect(heading().textContent).toContain(word);
    await user.keyboard(" 3");
  }
});

test.each([
  ["en", 6, 0, 12, "18 / 40 words, 6 learned", "You have started 18 of 40 words and learned 6."],
  ["tr", 6, 4, 8, "18 / 40 kelime, 6 tanesini öğrendin", "40 kelimeden 18 tanesine başladın, 6 tanesini öğrendin."],
  ["en", 0, 0, 1, "1 / 40 words", "You have started 1 of 40 words."],
  ["tr", 0, 0, 1, "1 / 40 kelime", "40 kelimeden 1 tanesine başladın."],
  ["en", 40, 0, 0, "40 / 40 words, 40 learned", "You have started 40 of 40 words and learned 40."],
  ["en", 39, 1, 0, "40 / 40 words, 39 learned", "You have started 40 of 40 words and learned 39."],
])("/%s with %i known, %i due, and %i other cards has a bar and one line", async (language, known, due, later, line, spoken) => {
  decks[0] = createDeck("eins", 1, 40);
  save({ cards: stages(known, due, later) });
  await open(`/${language}/b1/cards/eins`);
  expect(progressLine()).toEqual([((known + due + later) / 40) * 100, line, spoken]);
  expect(firstWords()).toEqual([]);
});

test.each<[string, number, number, number, Partial<Progress>, string, string, number]>([
  ["only new, none started", 0, 0, 0, {}, "Start with the first 10 words", "İlk 10 kelimeyle başla", 10],
  ["one new, none started", 0, 0, 0, { cardDay: { ...GOAL_REACHED, newCards: 9 } }, "Start with the first word", "İlk kelimeyle başla", 1],
  ["only new", 0, 0, 5, {}, "Study 10 new words", "10 yeni kelime çalış", 10],
  ["one new", 0, 0, 59, {}, "Study 1 new word", "1 yeni kelime çalış", 1],
  ["due and new", 6, 4, 8, {}, "Study today's 14 cards", "Bugünkü 14 kartı çalış", 14],
  ["only due", 0, 5, 0, { cardDay: GOAL_REACHED }, "Study today's 5 cards", "Bugünkü 5 kartı çalış", 5],
  ["one due", 0, 1, 0, { cardDay: GOAL_REACHED }, "Study today's card", "Bugünkü kartı çalış", 1],
  ["as many due as fit", 0, 40, 0, {}, "Study today's 50 cards", "Bugünkü 50 kartı çalış", 50],
  ["more due than fit", 0, 45, 0, {}, "Study 50 cards", "50 kart çalış", 50],
  ["more due than fit, goal reached", 0, 45, 0, { cardDay: GOAL_REACHED }, "Study 40 cards", "40 kart çalış", 40],
  ["goal reached", 0, 0, 5, { cardDay: GOAL_REACHED }, "Study 10 more new words", "10 yeni kelime daha çalış", 10],
])("the button says what it starts: %s", async (_, known, due, later, progress, en, tr, count) => {
  decks[0] = createDeck("eins", 1, 60);
  save({ cards: stages(known, due, later), ...progress });
  await open("/tr/b1/cards/eins");
  expect(within(screen.getByRole("main")).getAllByRole("button")).toEqual([button(tr)]);
  await open();
  expect(within(screen.getByRole("main")).getAllByRole("button")).toEqual([button(en)]);
  expect(screen.queryByText(/40 repeats/)).toBeNull(); // the button says enough
  await press(en);
  expect(screen.getByText(`Cards finished: 0 of ${count}.`)).toBeDefined();
});

test("all cards started and nothing due: the bar, a message, and no button to start", async () => {
  save({ cards: stages(1, 0, 2) });
  await open();
  expect(progressLine()).toEqual([100, "3 / 3 words, 1 learned", expect.any(String)]);
  expect(heading().textContent).toBe("Done for today");
  expect(within(screen.getByRole("main")).queryByRole("button")).toBeNull();
});

test("with the goal reached, due cards come first", async () => {
  save({
    cards: { "eins-001": { box: 1, due: TODAY } },
    cardDay: { day: TODAY, newCards: 10, streak: 1 },
  });
  await open();
  expect(button("Study today's card")).toBeDefined();
  await press(START);
  expect(events()).toEqual([
    ["flashcard_session_started", { deck_id: "eins", due_count: 1, new_count: 0, beyond_goal: false }],
  ]);
});

test("no session starts if no cards are left at the click", async () => {
  vi.doMock("../../src/b1/selection", async (original) => ({
    ...(await original<object>()),
    selectCards: () => ({ due: [], fresh: [] }),
  }));
  await open();
  await press(START);
  expect(heading().textContent).toBe("Your first words");
  expect(track).not.toHaveBeenCalled();
});

test("a language switch keeps the flipped card, the session, and the focus", async () => {
  await open();
  await press(START);
  await press("Show answer");
  await press(/^Remembered/);
  await press("Show answer");
  const sent = events().length;
  wait();
  await user.click(screen.getByRole("link", { name: "Türkçe" }));

  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "Ekmek & tereyağı",
  );
  expect(cardText()).toMatch(/^Tamamlanan kart: 1 \/ 3\. .*eins-002/);
  expect(back()!.textContent).toBe("Anlamı: uydurma kelime");
  expect(screen.getByText("Bu uydurma bir kelime.").lang).toBe("tr");
  expect(
    within(screen.getByRole("group", { name: "Anlamını hatırladın mı?" }))
      .getAllByRole("button")
      .map(({ textContent }) => textContent),
  ).toEqual([
    "Hatırlamadım bu çalışmada tekrar",
    "Zor hatırladım yarın tekrar",
    "Hatırladım 3 gün sonra tekrar",
    "Çok kolaydı 7 gün sonra tekrar",
  ]);
  expect(document.activeElement!.textContent).toBe("Türkçe");
  expect(events().slice(sent).map(([name]) => name)).toEqual([
    "ui_language_changed",
  ]);

  // The focus is not on the card.
  await user.keyboard("3");
  expect(Object.keys(saved().cards)).toEqual(["eins-001"]);
  await press(/^Hatırladım/);
  expect(Object.keys(saved().cards)).toEqual(["eins-001", "eins-002"]);
});

test("leaving and coming back goes on, another deck has its own start screen", async () => {
  const router = await open();
  await press(START);
  await press("Show answer");
  await act(() => router.navigate("/en/b1/cards/zwei"));
  expect(heading().textContent).toBe("Your first words");
  await user.keyboard("1");
  expect(localStorage.getItem(KEY)).toBeNull();

  await act(() => router.navigate(URL));
  expect(back()).not.toBeNull();
  expect(events()).toHaveLength(1);

  // The title has the focus, and the keys work at once.
  expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
  await user.keyboard("3");
  expect(Object.keys(saved().cards)).toEqual(["eins-001"]);
});

test("a double tap on the link to the deck does not rate its flipped card", async () => {
  const router = await open();
  await press(START);
  await press("Show answer");
  await act(() => router.navigate("/en/b1"));
  wait();
  fireEvent.click(screen.getByRole("link", { name: "Bread & butter" }), {
    detail: 1,
  });
  const good = await screen.findByRole("button", { name: /^Remembered/ });
  wait(150);
  fireEvent.click(good, { detail: 1 });
  expect(localStorage.getItem(KEY)).toBeNull();
  expect(back()).not.toBeNull();

  wait(400);
  fireEvent.click(good, { detail: 1 });
  expect(Object.keys(saved().cards)).toEqual(["eins-001"]);
});

test("a double tap on the link to a finished deck does not leave it again", async () => {
  save({ cardDay: { day: TODAY, newCards: 10, streak: 1 } });
  const router = await open("/en/b1");
  wait();
  fireEvent.click(screen.getByRole("link", { name: "Bread & butter" }), {
    detail: 1,
  });
  const link = await screen.findByRole("link", { name: "See all decks" });
  wait(150);
  expect(fireEvent.click(link, { detail: 1 })).toBe(false);
  expect(router.state.location.pathname).toBe(URL);

  wait(400);
  fireEvent.click(link, { detail: 1 });
  expect(router.state.location.pathname).toBe("/en/b1");
});

test("starting another deck ends the session, with one event for the new start", async () => {
  const router = await open();
  await press(START);
  await act(() => router.navigate("/en/b1/cards/zwei"));
  await press(START);
  expect(cardText()).toMatch(/^Cards finished: 0 of 2\. .*zwei-001/);
  await act(() => router.navigate(URL));
  expect(heading().textContent).toBe("Your first words");
  expect(events()).toEqual([
    ["flashcard_session_started", { deck_id: "eins", due_count: 0, new_count: 3, beyond_goal: false }],
    ["flashcard_session_started", { deck_id: "zwei", due_count: 0, new_count: 2, beyond_goal: false }],
  ]);
});

test("the same deck can start again after the report", async () => {
  save({ cardDay: { day: TODAY, newCards: 9, streak: 1 } });
  await open();
  await press(START);
  await user.keyboard(" 3");
  expect(heading().textContent).toBe("Session finished");
  const sent = events().length;

  vi.setSystemTime(new Date("2026-03-13T12:00")); // the card is due again
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await reopenDeck();
  expect(events()).toHaveLength(sent);
  await press(START);
  expect(events().slice(sent)).toEqual([
    ["flashcard_session_started", { deck_id: "eins", due_count: 1, new_count: 2, beyond_goal: false }],
  ]);
  expect(cardText()).toMatch(/^Cards finished: 0 of 3\./);
});

// An old report would hide the cards that are due now (M2-12).
test.each([
  ["the next day", "2026-03-11T08:00", 10, "Study today's 3 cards"],
  ["after raising the goal", `${TODAY}T13:00`, 20, "Study 2 new words"],
] as const)("%s, a finished deck opens with its start screen", async (...args) => {
  const [, now, newCardLimit, start] = args;
  save({ cardDay: { day: TODAY, newCards: 9, streak: 1 } });
  await open();
  await press(START);
  await user.keyboard(" 2"); // due the next day
  expect(heading().textContent).toBe("Session finished");
  wait();
  await user.click(screen.getByRole("link", { name: "See all decks" }));

  vi.setSystemTime(new Date(now));
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await user.selectOptions(screen.getByRole("combobox"), `${newCardLimit}`);
  await user.click(screen.getByRole("link", { name: "Bread & butter" }));
  expect(screen.queryByText("Session finished")).toBeNull();
  expect(button(start)).toBeDefined();
});

test("opening decks from the list does not end a running session", async () => {
  const router = await open();
  await press(START);
  await user.keyboard(" ");
  // The second card, then the last one.
  for (const finished of [1, 2]) {
    await user.keyboard("3 ");
    for (const deck of ["Invented deck", "Bread & butter"]) {
      await act(() => router.navigate("/en/b1"));
      await user.click(screen.getByRole("link", { name: deck }));
    }
    expect(cardText()).toMatch(
      new RegExp(`^Cards finished: ${finished} of 3\\. .*eins-00${finished + 1}`),
    );
    expect(back()).not.toBeNull();
  }
});

test("a repeat after midnight is saved as Again", async () => {
  onlyCard({});
  await open();
  await press(START);
  await user.keyboard(" 1");
  vi.setSystemTime(new Date("2026-03-11T00:05"));
  await user.keyboard(" 4");
  expect(saved().cards["eins-001"]).toEqual({ box: 1, due: "2026-03-12" });
});

test("a reload ends the session, but the ratings are saved", async () => {
  await open();
  await press(START);
  await user.keyboard(" 1 3");
  await open();
  expect(button("Study 1 new word")).toBeDefined();
  expect(track).not.toHaveBeenCalled();
});

test("a card that another tab has rated does not move up twice", async () => {
  await open();
  await press(START);
  otherTabSaves({
    cards: { "eins-001": { box: 2, due: "2026-03-13" } },
    cardDay: { day: TODAY, newCards: 1, streak: 1 },
  });
  expect(events()).toHaveLength(1);
  expect(heading().textContent).toContain("eins-001");

  await user.keyboard(" 4");
  expect(saved().cards["eins-001"]).toEqual({ box: 2, due: "2026-03-13" });
  expect(saved().cardDay!.newCards).toBe(1);
  expect(events().at(-1)).toEqual([
    "flashcard_rated",
    { deck_id: "eins", rating: "easy", is_new: false },
  ]);
});

test("when nothing can be saved, a notice appears and the session goes on", async () => {
  await open();
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("full");
  });
  await press(START);
  await user.keyboard(" 3 1 3");
  expect(screen.getByText(/^Your progress cannot be saved/)).toBeDefined();
  expect(cardText()).toMatch(/^Cards finished: 2 of 3\. .*eins-002/);
  expect(
    events().map(([name]) => name).filter((name) => name === "flashcard_rated"),
  ).toHaveLength(3);
});

test.each([
  ["/tr/b1/cards/eins", "Ekmek & tereyağı"],
  ["/en/b1/cards/eins", "Bread & butter"],
])("the title and description of %s have the deck title", async (url, title) => {
  vi.resetModules();
  const { metaOf } = await import("../app");
  const [page, description] = metaOf(url) as [
    { title: string },
    { content: string },
  ];
  expect(page.title.startsWith(`${title}: `)).toBe(true);
  expect(description.content).toContain(`: ${title}. `);
});

test("deck ids are compared exactly", async () => {
  await open("/en/b1/cards/Eins");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "Page not found",
  );
  expect(track).not.toHaveBeenCalled();
});

test("the prerendered page has the title, but no card and nothing from storage", async () => {
  save({ cards: { "eins-001": { box: 1, due: TODAY } } });
  const read = vi.spyOn(Storage.prototype, "getItem");
  vi.resetModules();
  const { default: B1Deck } = await import("../../src/routes/b1-deck");
  const page = document.createElement("div");
  page.innerHTML = renderToString(
    <RouterProvider
      router={createMemoryRouter(
        [{ path: "/en/b1/cards/:deckId", Component: B1Deck }],
        { initialEntries: [`${URL}/`] },
      )}
    />,
  );

  expect(read).not.toHaveBeenCalledWith(KEY); // the router reads its own key
  expect(page.querySelector("h1")!.textContent).toBe("Bread & butter");
  expect(page.textContent).toContain("Invented words.");
  expect(page.querySelector("button")).toBeNull();
  expect(page.textContent).not.toMatch(/Wort|invented word/);
});
