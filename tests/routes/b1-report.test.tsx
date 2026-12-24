import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { DeckFile } from "../../src/b1/card";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import { createDeck } from "../fixtures/cards";

// The report after a session and the practice round (D41).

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
const LIST = "/en/b1";
const DECK = "/en/b1/cards/eins";
const MIXED = "/en/b1/mixed";
const GOAL_REACHED = { day: TODAY, newCards: 10, streak: 1 };

let track: typeof import("../../src/analytics").track;
let user: UserEvent;

const deck = (id: string, order: number, size: number, tr: string, en: string): DeckFile => ({
  ...createDeck(id, order, size),
  title: { tr, en, de: id },
});

beforeEach(() => {
  localStorage.clear();
  decks.splice(
    0,
    decks.length,
    deck("eins", 1, 4, "Ekmek", "Bread"),
    deck("zwei", 2, 2, "Süt", "Milk"),
  );
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(`${TODAY}T12:00`) });
  user = userEvent.setup();
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** Opens the page with a new copy of the app, like a real page load. */
async function open(url = DECK, slow?: { file: string; until: Promise<null> }) {
  cleanup();
  vi.resetModules();
  ({ track } = await import("../../src/analytics"));
  vi.mocked(track).mockClear();
  const { openApp } = await import("../app");
  return openApp(url, slow);
}

const save = (progress: Partial<Progress>) =>
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
const main = () => screen.getByRole("main");
const heading = () => within(main()).getAllByRole("heading", { level: 2 })[0];
const wait = (ms = 1000) => vi.setSystemTime(Date.now() + ms);
const press = async (name: string | RegExp) => {
  wait();
  await user.click(screen.getByRole("button", { name }));
};
const clickLink = async (name: string) => {
  wait();
  await user.click(screen.getByRole("link", { name }));
};
/** The button of a start screen that is not done for today. Its texts have their own test. */
const START = /^(Start with|Study|İlk|Bugünkü|\d+ yeni kelime çalış)/;
const events = () => vi.mocked(track).mock.calls;
const goToTime = (time: string) => {
  vi.setSystemTime(new Date(time));
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
};
const otherTabSaves = (progress: Partial<Progress>) =>
  act(() => {
    save(progress);
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });
const later = (...ids: string[]): Progress["cards"] =>
  Object.fromEntries(ids.map((id) => [id, { box: 2, due: "2026-03-20" }]));

/** Every text of the report below its heading, in order. */
const report = () =>
  [...heading().parentElement!.querySelectorAll("p, dl > div, h3, li, button, a")].map(
    (element) =>
      element.matches("dl > div")
        ? `${element.querySelector("dt")!.textContent} ${element.querySelector("dd")!.textContent}`
        : (element.querySelector("[aria-hidden]") ?? element).textContent, // as on screen
  );
const buttons = () => within(main()).queryAllByRole("button").map((one) => one.textContent);
const nextStepSent = () =>
  events()
    .filter(([name]) => name === "flashcard_session_completed")
    .map(([, properties]) => (properties as { next_step: string }).next_step);

/** Starts the deck and rates by keyboard. */
async function finish(keys: string) {
  await press(START);
  await user.keyboard([...keys].map((key) => ` ${key}`).join(""));
}

test("the report of a deck: first ratings, hard words, and one next step", async () => {
  await open();
  // 001 again, 002 hard, 003 good, 004 very easy, then 001 comes back twice.
  await finish("123414");
  expect(document.activeElement).toBe(heading());
  expect(heading().textContent).toBe("Session finished");
  expect(report()).toEqual([
    "Bread: 4 cards",
    "Remembered 2",
    "Hard 1",
    "Not remembered 1",
    "Words that were hard for you",
    "das Wort eins-001: invented word",
    "das Wort eins-002: invented word",
    "4 / 4 words",
    "2 cards to repeat tomorrow.",
    "Practice the 2 hard words again",
    "See all decks",
  ]);
  const word = screen.getByText("das Wort eins-001");
  expect(word.lang).toBe("de");
  expect((word.nextElementSibling as HTMLElement).lang).toBe("en");
  expect(nextStepSent()).toEqual(["practice"]);
});

test("the report counts the started and the remembered words of the deck", async () => {
  save({ cards: { "eins-004": { box: 3, due: TODAY } }, newCardLimit: 5, cardDay: { ...GOAL_REACHED, newCards: 3 } });
  await open();
  await finish("333"); // the due card is remembered now
  expect(report()).toContain("3 / 4 words, 1 learned");
  expect(screen.getByText("You have started 3 of 4 words and learned 1.")).toBeDefined();
  expect(document.querySelector<HTMLElement>("main [aria-hidden] > [style]")!.style.width).toBe("75%");
});

test("in Turkish, with one hard word", async () => {
  await open("/tr/b1/cards/eins");
  await press(START);
  await user.keyboard(" 3 2 3 3");
  expect(report()).toEqual([
    "Ekmek: 4 kart",
    "Hatırladın 3",
    "Zor hatırladın 1",
    "Hatırlamadın 0",
    "Zorlandığın kelimeler",
    "das Wort eins-002: uydurma kelime",
    "4 / 4 kelime",
    "Yarın 1 kart tekrar edilecek.",
    "Zorlandığın kelimeyi tekrar et",
    "Bütün desteleri gör",
  ]);
});

test("without hard words, other cards of today come next, from all decks", async () => {
  save({ cards: { "zwei-001": { box: 1, due: TODAY } } });
  const router = await open();
  await finish("3333");
  expect(report()).toEqual([
    "Bread: 4 cards",
    "Remembered 4",
    "Hard 0",
    "Not remembered 0",
    "4 / 4 words",
    "Cards left for today: 1 new word, 1 to repeat.",
    "Continue with the mixed deck",
    "See all decks",
  ]);
  expect(nextStepSent()).toEqual(["more_cards"]);

  const sent = events().length;
  await press("Continue with the mixed deck");
  expect(router.state.location.pathname).toBe(MIXED);
  expect(events().slice(sent)).toEqual([
    [
      "flashcard_session_started",
      { deck_id: "mixed", due_count: 1, new_count: 1, beyond_goal: false },
    ],
  ]);
  expect(heading().textContent).toContain("zwei-001");
});

test("with the goal reached and nothing due tomorrow, one line asks to come back for new cards", async () => {
  save({ cardDay: { ...GOAL_REACHED, newCards: 6 } });
  await open();
  await finish("3333");
  expect(report()[0]).toBe("You have finished today's cards!");
  expect(report().slice(-3)).toEqual([
    "4 / 4 words",
    "Come back tomorrow for new words.",
    "See all decks",
  ]);
  expect(buttons()).toEqual([]);
  expect(nextStepSent()).toEqual(["tomorrow"]);
});

test("the same line after a round, but not next to the practice button", async () => {
  save({
    cards: { ...later("eins-002", "eins-003", "eins-004"), "eins-001": { box: 3, due: TODAY } },
    cardDay: GOAL_REACHED,
  });
  await open();
  await finish("2"); // hard, but back only in 7 days
  expect(report()).toContain("No cards to repeat tomorrow.");
  expect(report()).not.toContain("Come back tomorrow for new words.");
  await press("Practice the hard word again");
  await user.keyboard(" 2");
  expect(report()).toEqual([
    "You practiced the hard word again. Its repeat day did not change.",
    "Come back tomorrow for new words.",
    "See all decks",
  ]);
});

test.each([
  ["reached", 6, true],
  ["not reached", 0, false],
])("all cards started, goal %s: the step does not ask to come back for new cards", async (_, newCards, isReached) => {
  save({
    cards: later("zwei-001", "zwei-002"),
    cardDay: { ...GOAL_REACHED, newCards },
  });
  await open();
  await finish("3333");
  expect(report().includes("You have finished today's cards!")).toBe(isReached);
  expect(report().slice(-3)).toEqual([
    "No cards to repeat tomorrow.",
    "You have started all cards. Each card comes back when it is time to repeat it.",
    "See all decks",
  ]);
  expect(nextStepSent()).toEqual(["tomorrow"]);
});

test("with hard words, the report also says that the cards of today are finished", async () => {
  save({ cardDay: { ...GOAL_REACHED, newCards: 6 } });
  await open();
  await finish("2333");
  expect(report()[0]).toBe("You have finished today's cards!");
  expect(report()).toContain("1 card to repeat tomorrow.");
  expect(report()).not.toContain("Come back tomorrow.");
  await press("Practice the hard word again");
  await user.keyboard(" 2");
  expect(report()).toEqual([
    "You practiced the hard word again. Its repeat day did not change.",
    "1 card is waiting tomorrow.",
    "See all decks",
  ]);
});

test("if only the last card was hard, the event says practice, like the report", async () => {
  await open();
  await finish("3332");
  expect(buttons()).toEqual(["Practice the hard word again"]);
  expect(nextStepSent()).toEqual(["practice"]);
});

test("the mixed session from the report of a deck takes new cards from every deck", async () => {
  decks.push(deck("drei", 3, 3, "Tuz", "Salt"));
  await open();
  await finish("3333");
  await press("Continue with the mixed deck");
  const shown = [];
  for (let turn = 0; turn < 4; turn++) {
    shown.push(/(zwei|drei)-\d+/.exec(heading().textContent!)![0]);
    await user.keyboard(" 3");
  }
  expect(shown).toEqual(["zwei-001", "drei-001", "zwei-002", "drei-002"]);
});

/** Opens the deck, finishes it, and starts the mixed session, whose page is slow. */
async function startSlowMixed() {
  let load!: () => void;
  const until = new Promise<null>((resolve) => (load = () => resolve(null)));
  const router = await open(DECK, { file: "routes/b1-mixed.tsx", until });
  await finish("3333");
  await press("Continue with the mixed deck");
  expect(router.state.location.pathname).toBe(DECK);
  return { router, load: () => act(async () => load()) };
}

test("while the page of the mixed session loads, no old button can end it", async () => {
  const { router, load } = await startSlowMixed();
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Bread");
  expect(buttons()).toEqual([]);
  expect(within(main()).queryByRole("heading", { level: 2 })).toBeNull();
  await load();
  expect(router.state.location.pathname).toBe(MIXED);
  expect(heading().textContent).toContain("zwei-001");
  expect(events().filter(([name]) => name === "flashcard_session_started")).toHaveLength(2);
});

test("a language switch while that page loads shows the deck, not a blank page", async () => {
  const { router, load } = await startSlowMixed();
  await clickLink("Türkçe");
  expect(router.state.location.pathname).toBe("/tr/b1/cards/eins");
  expect(heading().textContent).toBe("Bugünlük bu kadar");
  await load();
  expect(router.state.location.pathname).toBe("/tr/b1/cards/eins");
  expect(heading().textContent).toBe("Bugünlük bu kadar");
});

test("the start screen stays while another page loads, or the mixed one without a session", async () => {
  for (const [file, url] of [["b1", LIST], ["b1-mixed", MIXED]]) {
    const until = new Promise<null>(() => {});
    const router = await open(DECK, { file: `routes/${file}.tsx`, until });
    act(() => void router.navigate(url));
    expect(router.state.navigation.location?.pathname).toBe(url);
    expect(heading().textContent).toBe("Your first words");
    expect(buttons()).toEqual(["Start with the first 4 words"]);
  }
});

test("the report of a mixed session has all decks, and its button starts the next one", async () => {
  decks[0] = deck("eins", 1, 45, "Ekmek", "Bread");
  save({
    cards: Object.fromEntries(
      decks[0].cards.slice(0, 41).map(({ id }) => [id, { box: 2, due: TODAY }]),
    ),
    cardDay: GOAL_REACHED,
  });
  await open(MIXED);
  await finish("3".repeat(40));
  // The goal is reached, but a card is left, so today's cards are not finished.
  expect(report()).toEqual([
    "Mixed deck: 40 cards",
    "Remembered 40",
    "Hard 0",
    "Not remembered 0",
    "41 / 47 words",
    "Cards left for today: 1 to repeat.",
    "Continue with the mixed deck",
    "See all decks",
  ]);
  expect(nextStepSent()).toEqual(["more_cards"]);
  await press("Continue with the mixed deck");
  expect(screen.getByText("Cards finished: 0 of 1.")).toBeDefined();
  expect(document.activeElement).toBe(heading());
});

test("the next step follows midnight, a changed goal, and another tab, without an event", async () => {
  save({ cardDay: { ...GOAL_REACHED, newCards: 6 } });
  await open();
  await finish("3333");
  const sent = events().length;
  const saved = JSON.parse(localStorage.getItem(KEY)!) as Progress;

  otherTabSaves({ ...saved, newCardLimit: 20 });
  expect(report()).toContain("Cards left for today: 2 new words.");
  otherTabSaves({ ...saved, cards: { ...saved.cards, ...later("zwei-001", "zwei-002") } });
  expect(buttons()).toEqual([]);
  otherTabSaves(saved);
  expect(buttons()).toEqual([]);
  goToTime("2026-03-11T00:01");
  expect(report()).toContain("Cards left for today: 2 new words.");
  otherTabSaves({ ...saved, cards: { ...saved.cards, ...later("zwei-001", "zwei-002") } });
  expect(report()).toContain("No cards to repeat tomorrow.");
  goToTime("2026-03-12T08:00"); // the cards of the session are due on the 13th
  expect(report()).toContain("4 cards to repeat tomorrow.");
  expect(events()).toHaveLength(sent);
});

test("a practice round saves nothing, and repeats words until they are remembered", async () => {
  await open();
  await finish("12333");
  const before = localStorage.getItem(KEY);
  const write = vi.spyOn(Storage.prototype, "setItem");
  const sent = events().length;

  await press("Practice the 2 hard words again");
  expect(document.activeElement).toBe(heading());
  const note = "This is only practice. It does not change when your cards come back.";
  const described = () =>
    heading()
      .getAttribute("aria-describedby")!
      .split(" ")
      .map((id) => document.getElementById(id)!.textContent);
  expect(described()).toEqual([note, "Cards finished: 0 of 2."]);
  expect(heading().textContent).toContain("eins-001");
  expect(screen.getByText(/the keys 1 and 2 rate the card/)).toBeDefined();

  await press("Show answer");
  expect(buttons()).toEqual([
    "Not remembered again in this round",
    "Remembered done for this round",
  ]);
  await user.keyboard("34");
  expect(screen.getByRole("heading", { level: 3 })).toBeDefined(); // same card, still flipped
  await press(/^Not remembered/);
  expect(document.activeElement).toBe(heading());
  expect(heading().textContent).toContain("eins-002");
  expect(described()).toEqual(["Cards finished: 0 of 2."]); // read out only once
  expect(screen.getByText(note)).toBeDefined();
  await user.keyboard(" 2");
  expect(heading().textContent).toContain("eins-001");
  expect(described()).toEqual(["Cards finished: 1 of 2. You are repeating this card."]);
  await user.keyboard(" 1 2");

  expect(document.activeElement).toBe(heading());
  expect(heading().textContent).toBe("Practice finished");
  expect(report()).toEqual([
    "You practiced the 2 hard words again. Their repeat days did not change.",
    "Cards left for today: 2 new words.", // never a second round
    "Continue with the mixed deck",
    "See all decks",
  ]);
  expect(write).not.toHaveBeenCalled();
  expect(localStorage.getItem(KEY)).toBe(before);
  expect(events().slice(sent)).toEqual([["flashcard_practice_started", { deck_id: "eins" }]]);
});

test("a round after a mixed session, with one word, and nothing left for today", async () => {
  save({ cards: later("eins-002", "eins-003", "eins-004", "zwei-001", "zwei-002") });
  await open(MIXED);
  await finish("2");
  await press("Practice the hard word again");
  expect(events().at(-1)).toEqual(["flashcard_practice_started", { deck_id: "mixed" }]);
  expect(heading().textContent).toContain("Bread");
  await user.keyboard(" 2");
  expect(report()).toEqual([
    "You practiced the hard word again. Its repeat day did not change.",
    "1 card is waiting tomorrow.",
    "See all decks",
  ]);
  expect(buttons()).toEqual([]);
});

test("opening a deck from the list ends a round", async () => {
  await open();
  await finish("2333");
  await press("Practice the hard word again");
  await clickLink("Back to Deutsch B1"); // the arrow
  await clickLink("Milk");
  await clickLink("Deutsch B1");
  await clickLink("Bread");
  expect(heading().textContent).toBe("Done for today");
});

test("the box does not continue a round, it starts the cards of today", async () => {
  save({ newCardLimit: 5 });
  const router = await open(MIXED);
  await finish("23333");
  await press("Practice the hard word again");
  await act(() => router.navigate(LIST));
  // One card is left, and the goal is reached.
  expect(buttons()).toContain("Study 1 more new word");
  expect(buttons()).not.toContain("Continue");
  await press("Study 1 more new word");
  expect(router.state.location.pathname).toBe(MIXED);
  expect(screen.getByText("Cards finished: 0 of 1.")).toBeDefined();
  expect(screen.queryByText(/only practice/)).toBeNull();
});

test("a reload ends the round, and a language switch keeps it and the report", async () => {
  const router = await open();
  await finish("2333");
  await clickLink("Türkçe");
  expect(heading().textContent).toBe("Çalışma bitti");
  await press("Zorlandığın kelimeyi tekrar et");
  await user.keyboard(" ");
  await clickLink("English");
  expect(router.state.location.pathname).toBe(DECK);
  expect(screen.getByText(/only practice/)).toBeDefined();
  expect(screen.getByRole("heading", { level: 3 })).toBeDefined();
  const names = events().map(([name]) => name);
  expect(names.slice(names.indexOf("flashcard_session_completed") + 1)).toEqual([
    "ui_language_changed",
    "flashcard_practice_started",
    "ui_language_changed",
  ]);
  await open();
  expect(heading().textContent).toBe("Done for today");
  expect(track).not.toHaveBeenCalled();
});

test.each([1, 2])("a double click on the practice button (detail %i) starts one round", async (detail) => {
  await open();
  await finish("2333");
  const sent = events().length;
  const practice = screen.getByRole("button", { name: "Practice the hard word again" });
  wait();
  fireEvent.click(practice, { detail: 1 });
  wait(150);
  fireEvent.click(screen.getByRole("button", { name: "Show answer" }), { detail });
  expect(screen.queryByRole("heading", { level: 3 })).toBeNull();
  expect(events().slice(sent)).toEqual([["flashcard_practice_started", { deck_id: "eins" }]]);
});

test("a round goes on after midnight and changes nothing", async () => {
  await open();
  await finish("2333");
  const before = localStorage.getItem(KEY);
  await press("Practice the hard word again");
  goToTime("2026-03-11T00:01");
  await user.keyboard(" 1 2");
  expect(heading().textContent).toBe("Practice finished");
  expect(localStorage.getItem(KEY)).toBe(before);
});

// Phones can report both taps with detail 1.
test.each([1, 2])("a double tap on the last rating (detail %i) starts nothing", async (detail) => {
  const router = await open();
  await finish("333");
  const tapTwice = (name: RegExp, next: string) => {
    wait();
    fireEvent.click(screen.getByRole("button", { name }), { detail: 1 });
    wait(150);
    fireEvent.click(screen.getByRole("button", { name: next }), { detail });
  };
  await user.keyboard(" ");
  tapTwice(/^Hard/, "Practice the hard word again");
  expect(heading().textContent).toBe("Session finished");

  await press("Practice the hard word again");
  await user.keyboard(" ");
  tapTwice(/^Remembered/, "Continue with the mixed deck");
  expect(heading().textContent).toBe("Practice finished");
  expect(router.state.location.pathname).toBe(DECK);
  expect(events().at(-1)![0]).toBe("flashcard_practice_started");
});
