import { fireEvent, screen, within, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import catalogJson from "../../content/citizenship/questions.json";
import type { Rating } from "../../src/b1/card";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import progressV1 from "../fixtures/progress-v1.json";
import { seededRandom } from "../fixtures/random";
import { DECKS, firstCards, forgetRated, KEY, openTab, reload, saved, setTime, tellOtherTabs, type Tab, startText } from "./cards";

// Whole visits over several days, through the real pages with the real decks.

vi.mock("../../src/analytics");

beforeEach(() => {
  localStorage.clear();
  vi.stubEnv("TZ", "Europe/Berlin");
  // The clock stands still until a test moves it. Timers are real.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.spyOn(Math, "random").mockImplementation(seededRandom(1));
  // Not in jsdom.
  Element.prototype.scrollIntoView = vi.fn();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const save = (progress: object) =>
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
const times = (count: number, rating: Rating) => Array<Rating>(count).fill(rating);
const h2 = (tab: Tab) => tab.main().querySelector("h2")!.textContent;

/** Opens the app at this time and returns the numbers on all pages. */
async function visit(time: string) {
  vi.setSystemTime(new Date(time));
  const tab = await reload("/en");
  return { tab, numbers: await tab.numbers() };
}

/** The button of a start screen that is not done for today. */
const START = /^(Start with|Study) /;

async function startDeck(tab: Tab, deckId: string, due: number, fresh: number) {
  await tab.goTo(`/en/b1/cards/${deckId}`);
  const isFirst = !DECKS.find(({ id }) => id === deckId)!.cards.some(
    ({ id }) => localStorage.getItem(KEY)?.includes(`"${id}"`),
  );
  const start = isFirst
    ? `Start with the first ${fresh} words`
    : startText("en", due, fresh);
  tab.press(start);
}

test("five weeks: goal over all decks, due cards, streak, a gap, midnight, and summer time", async () => {
  // Wednesday evening, first visit. Two decks share the 10 new cards.
  let { tab, numbers } = await visit("2026-03-25T20:00");
  expect(numbers).toEqual({
    streak: 0, keepStreak: false, practiced: 0, due: 0, goal: "0 / 10", decks: {},
  });
  await startDeck(tab, "arbeit", 0, 10);
  expect(tab.rate("again", "hard", "good", "easy", "good", "good")).toEqual(
    firstCards("arbeit", 6),
  );
  await startDeck(tab, "wohnen", 0, 4);
  expect(tab.rate(...times(4, "good"))).toEqual(firstCards("wohnen", 4));
  expect(tab.text()).toMatch(/: 4 cards/);
  await tab.goTo("/en/b1/cards/arbeit");
  expect(tab.text()).toContain("You have finished today's cards!");
  expect(await tab.numbers()).toEqual({
    streak: 1, keepStreak: false, practiced: 10, due: 0, goal: "10 / 10",
    decks: { arbeit: [6, 0, 0], wohnen: [4, 0, 0] },
  });

  // Thursday morning, less than 24 hours later. Repeating uses no new cards.
  ({ tab, numbers } = await visit("2026-03-26T07:00"));
  expect(numbers).toEqual({
    streak: 1, keepStreak: true, practiced: 10, due: 2, goal: "0 / 10",
    decks: { arbeit: [6, 0, 2], wohnen: [4, 0, 0] },
  });
  await startDeck(tab, "arbeit", 2, 10);
  expect(tab.rate("good", "good").sort()).toEqual(firstCards("arbeit", 2).sort());
  expect(await tab.numbers()).toMatchObject({
    streak: 2, keepStreak: false, practiced: 10, due: 0, goal: "0 / 10",
  });

  // Friday: only new cards, and fewer of them.
  ({ tab, numbers } = await visit("2026-03-27T12:00"));
  expect(numbers).toMatchObject({ streak: 2, due: 0, goal: "0 / 10" });
  fireEvent.change(within(tab.root).getByRole("combobox"), { target: { value: "5" } });
  await startDeck(tab, "gesundheit", 0, 5);
  tab.rate(...times(5, "easy"));
  expect(await tab.numbers()).toMatchObject({
    streak: 3, practiced: 15, goal: "5 / 5", decks: { gesundheit: [5, 0, 0] },
  });

  // Saturday night. The session goes on after midnight, on the day with 23 hours.
  ({ tab, numbers } = await visit("2026-03-28T23:58"));
  expect(numbers).toMatchObject({ streak: 3, keepStreak: true, due: 7, goal: "0 / 5" });
  await startDeck(tab, "arbeit", 3, 5);
  const [saturday] = tab.rate("good", "good");
  setTime("2026-03-29T00:00:30");
  expect(tab.text()).toContain("Cards finished: 2 of 8.");
  const [sunday] = tab.rate("good");
  expect(saved().cards[saturday].due).toBe("2026-04-04");
  expect(saved().cards[sunday].due).toBe("2026-04-05");
  expect(tab.rate(...times(5, "good"))).toEqual(firstCards("arbeit", 11).slice(6));
  expect(tab.text()).toMatch(/: 8 cards/);
  // The new cards count for Sunday, and two more cards are due.
  expect(await tab.numbers()).toEqual({
    streak: 5, keepStreak: false, practiced: 20, due: 6, goal: "5 / 5",
    decks: { arbeit: [11, 0, 2], wohnen: [4, 0, 4], gesundheit: [5, 0, 0] },
  });

  // Monday: only a look. The streak ends when the day is over, not before.
  ({ tab, numbers } = await visit("2026-03-30T10:00"));
  expect(numbers).toMatchObject({ streak: 5, keepStreak: true, due: 6, goal: "0 / 5" });
  setTime("2026-03-30T23:59:59");
  expect(await tab.numbers()).toMatchObject({ streak: 5 });
  setTime("2026-03-31T00:00");
  expect(await tab.numbers()).toMatchObject({ streak: 0, keepStreak: false, due: 6 });
  await startDeck(tab, "arbeit", 2, 5);
  const [forgotten] = tab.rate("again", "good");
  expect(await tab.numbers()).toMatchObject({ streak: 1, due: 4, goal: "0 / 5" });

  // The forgotten card is back on the next day, with the others for that day.
  ({ numbers } = await visit("2026-04-01T12:00"));
  expect(saved().cards[forgotten]).toEqual({ box: 1, due: "2026-04-01" });
  expect(numbers).toMatchObject({
    streak: 1, keepStreak: true, due: 11, decks: { arbeit: [11, 0, 7] },
  });

  // After a month away, everything is due, and the longest overdue cards come first.
  ({ tab, numbers } = await visit("2026-04-30T12:00"));
  expect(numbers).toEqual({
    streak: 0, keepStreak: false, practiced: 20, due: 20, goal: "0 / 5",
    decks: { arbeit: [11, 0, 11], wohnen: [4, 0, 4], gesundheit: [5, 0, 5] },
  });
  const before = saved().cards;
  await startDeck(tab, "arbeit", 11, 5);
  const days = tab.rate(...times(11, "good")).map((id) => before[id].due);
  expect(days).toEqual([...days].sort());
  const after = {
    streak: 1, keepStreak: false, practiced: 20, due: 9, goal: "0 / 5",
    decks: { arbeit: [6, 5, 0], wohnen: [4, 0, 4], gesundheit: [5, 0, 5] },
  };
  // The session still has its new cards, so the deck page has no counts yet.
  expect(await tab.numbers()).toEqual({ ...after, decks: { ...after.decks, arbeit: [11, 0] } });
  tab = await reload("/en");
  expect(await tab.numbers()).toEqual(after);
});

test("after the goal: extra cards from several decks, the next day, and another goal", async () => {
  let { tab } = await visit("2026-12-23T18:00");
  await startDeck(tab, "arbeit", 0, 10);
  tab.rate(...times(10, "good"));
  for (const [deckId, already] of [["arbeit", 10], ["reisen", 0], ["reisen", 10]] as const) {
    await tab.numbers(); // closes the report, by the link in the list
    await tab.goTo(`/en/b1/cards/${deckId}`);
    expect(tab.text()).toContain("You have finished today's cards!");
    tab.press("Study 10 more new words");
    expect(tab.rate(...times(10, "good"))).toEqual(
      firstCards(deckId, already + 10).slice(already),
    );
  }
  const numbers = {
    streak: 1, keepStreak: false, practiced: 40, due: 0, goal: "40 / 10",
    decks: { arbeit: [20, 0, 0], reisen: [20, 0, 0] },
  };
  expect(await tab.numbers()).toEqual(numbers);
  tab = await reload("/en");
  expect(await tab.numbers()).toEqual(numbers);

  // A goal below the cards of today changes only the numbers.
  const choose = (value: string) =>
    fireEvent.change(within(tab.root).getByRole("combobox"), { target: { value } });
  choose("30");
  expect(await tab.numbers()).toMatchObject({ goal: "40 / 30" });

  // The next day starts at 0, with the goal of yesterday.
  ({ tab } = await visit("2026-12-24T08:00"));
  expect(await tab.numbers()).toMatchObject({ streak: 1, keepStreak: true, goal: "0 / 30" });
  choose("5");
  await startDeck(tab, "wohnen", 0, 5);
  tab.rate(...times(5, "good"));
  expect(await tab.numbers()).toMatchObject({ streak: 2, practiced: 45, goal: "5 / 5" });

  // On the day of the first repeats, they come before extra cards.
  ({ tab } = await visit("2026-12-26T08:00"));
  expect(await tab.numbers()).toMatchObject({ due: 40, goal: "0 / 5" });
  await startDeck(tab, "arbeit", 20, 5);
  tab.rate(...times(20, "good"), ...times(5, "good"));
  await tab.goTo("/en/b1/cards/reisen");
  expect(tab.text()).toContain(startText("en", 20, 0));
});

test("the mixed session: every deck gets its turn, and due cards come first", async () => {
  save({ newCardLimit: 5 });
  const start = async (time: string) => {
    const { tab } = await visit(time);
    tab.press("Start");
    await waitFor(() => expect(tab.router.state.location.pathname).toBe("/en/b1/mixed"));
    return tab;
  };
  const decksOf = (ids: string[]) =>
    new Set(ids.map((id) => DECKS.find(({ cards }) => cards.some((card) => card.id === id))!.id));

  let tab = await start("2026-12-23T18:00");
  const first = tab.rate(...times(5, "hard")); // due tomorrow
  expect(decksOf(first).size).toBe(5);
  expect(await tab.numbers()).toMatchObject({ streak: 1, practiced: 5, due: 0, goal: "5 / 5" });

  tab = await start("2026-12-24T18:00");
  expect(tab.rate(...times(5, "good")).sort()).toEqual([...first].sort());
  const second = tab.rate(...times(5, "good"));
  expect(tab.text()).toContain("Mixed deck: 10 cards");
  // The other decks first, then one deck for the second time.
  expect(decksOf([...first, ...second]).size).toBe(DECKS.length);
  expect(await tab.numbers()).toMatchObject({ streak: 2, practiced: 10, due: 0, goal: "5 / 5" });
});

test("a card comes back on the day its button promised, from new to known", async () => {
  const [id] = firstCards("reisen", 1);
  // Over the end of summer time on 25 October and into the next year.
  const visits: [day: string, dayBefore: string | null, promise: string][] = [
    ["2026-10-15", null, "Remembered again in 3 days"],
    ["2026-10-18", "2026-10-17", "Remembered again in 7 days"],
    ["2026-10-25", "2026-10-24", "Remembered again in 14 days"],
    ["2026-11-08", "2026-11-07", "Remembered again in 30 days"],
    ["2026-12-08", "2026-12-07", "Very easy again in 30 days"],
    ["2027-01-07", "2027-01-06", "Hard again in 30 days"],
    ["2027-02-06", "2027-02-05", "Not remembered again in this session"],
    ["2027-02-07", "2027-02-06", "Hard again tomorrow"],
    ["2027-02-08", "2027-02-07", "Very easy again in 7 days"],
    ["2027-02-15", "2027-02-14", "Remembered again in 14 days"],
  ];
  for (const [day, dayBefore, promise] of visits) {
    if (dayBefore) {
      expect((await visit(`${dayBefore}T23:59:59`)).numbers.due).toBe(0);
      expect((await visit(`${day}T00:00`)).numbers.due).toBe(1);
    }
    // Late in the evening. The time of the day must not matter.
    const { tab } = await visit(`${day}T23:30`);
    await startDeck(tab, "reisen", dayBefore ? 1 : 0, 10);
    tab.showAnswer();
    expect(tab.cardId()).toBe(id);
    expect(tab.ratingButtons().map((button) => button.textContent)).toContain(promise);
    tab.press(promise);
    expect(Object.keys(saved().cards)).toEqual([id]);
  }
  expect((await visit("2027-02-15T23:45")).numbers).toMatchObject({
    streak: 1, decks: { reisen: [0, 1, 0] },
  });
});

test("a reload at any moment loses no rating and starts nothing by itself", async () => {
  const url = "/en/b1/cards/bildung";
  const [first, second, third] = firstCards("bildung", 3);
  vi.setSystemTime(new Date("2026-12-23T14:30"));
  let tab = await reload(url);
  tab.press(START);
  tab = await reload(url);
  expect(h2(tab)).toBe("Your first words");
  tab.press(START);
  tab.press("Show answer");
  tab = await reload(url);
  expect(localStorage.getItem(KEY)).toBeNull();

  tab.press(START);
  expect(tab.rate("again", "easy")).toEqual([first, second]);
  const numbers = await tab.numbers();
  expect(numbers).toEqual({
    streak: 1, keepStreak: false, practiced: 2, due: 0, goal: "2 / 10",
    decks: { bildung: [2, 0] }, // the session is still running
  });
  const stored = localStorage.getItem(KEY);
  tab = await reload("/en");
  expect(await tab.numbers()).toEqual({ ...numbers, decks: { bildung: [2, 0, 0] } });
  expect(localStorage.getItem(KEY)).toBe(stored);

  // The next session goes on with the next card.
  await startDeck(tab, "bildung", 0, 8);
  expect(tab.rate("good")).toEqual([third]);
});

// Saved by the app of M1 (commit 57ee316), not written by hand: some practice, a
// finished exam, and an exam started on 2026-12-23 at 19:00 with 9 answers.
const V1 = JSON.stringify(progressV1);

test("progress of M1 is kept: the exam goes on, study starts at question 1, and the cards work", async () => {
  localStorage.setItem(KEY, V1);
  const { tab, numbers } = await visit("2026-12-23T19:10");
  expect(numbers).toEqual({
    streak: 0, keepStreak: false, practiced: 0, due: 0, goal: "0 / 10", decks: {},
  });
  await tab.goTo("/en");
  expect(tab.text()).toContain("32 / 310 questions");
  await tab.goTo("/en/test/results");
  await waitFor(() =>
    expect(tab.text()).toContain("Passed22 of 33 correct"),
  );
  await tab.goTo("/en");
  expect(localStorage.getItem(KEY)).toBe(V1); // reading writes nothing

  // The first change is a card. All of M1 stays as it was.
  await startDeck(tab, "arbeit", 0, 10);
  const [card] = tab.rate("good");
  const NEW_FIELDS = {
    cards: { [card]: { box: 2, due: "2026-12-26" } },
    cardDay: { day: "2026-12-23", newCards: 1, streak: 1 },
    cardsByDay: { "2026-12-23": 1 },
  };
  expect(saved()).toEqual({ ...emptyProgress(), ...progressV1, ...NEW_FIELDS, version: 3 });
  expect(localStorage.getItem(`${KEY}.backup`)).toBeNull(); // it is not damaged data

  // Study mode opens at the first question, then remembers its place.
  const study = await reload("/en/test/study");
  await screen.findByText("Question 1 of 300");
  study.press("Next");
  await reload("/en/test/study");
  await screen.findByText("Question 2 of 300");

  // The exam goes on where it was, with the time that is left.
  vi.setSystemTime(new Date("2026-12-23T19:20"));
  const exam = await reload("/en/test/exam");
  await screen.findByText(/^Question 10 of 33/);
  expect(exam.text()).toContain("Time left: 40:00");
  expect(exam.text()).toContain("Answered: 9 of 33");
  const { questionIds, answers } = progressV1.exam;
  for (const id of questionIds.slice(9)) {
    const { correctIndex } = catalogJson.find((question) => question.id === id)!;
    fireEvent.click(exam.main().querySelectorAll("article input[type=radio]")[correctIndex]);
    if (id !== questionIds.at(-1)) exam.press("Next");
  }
  exam.press("Finish exam");
  exam.press("Finish and see the result");
  await screen.findByRole("heading", { level: 1, name: "Your results" });
  const isCorrect = (answer: number | null, index: number) =>
    catalogJson.find(({ id }) => id === questionIds[index])!.correctIndex === answer;
  const score = 24 + answers.slice(0, 9).filter(isCorrect).length;
  expect(exam.text()).toContain(`Passed: ${score} of 33 correct`);

  expect(saved()).toMatchObject({
    attempts: [progressV1.attempts[0], { questionIds, score }],
    exam: null,
    bookmarks: progressV1.bookmarks,
    contentLanguage: "de_tr",
    study: { scope: "general", positions: { general: 1, state: 0 } },
    ...NEW_FIELDS,
  });
});

test("an exam of M1 whose time is over waits on the B1 pages, and is then submitted", async () => {
  localStorage.setItem(KEY, V1);
  const { tab } = await visit("2026-12-24T09:00");
  await startDeck(tab, "arbeit", 0, 10);
  tab.rate("good");
  expect(saved().exam).toEqual(progressV1.exam);

  await tab.goTo("/en/test");
  await waitFor(() => expect(saved().exam).toBeNull());
  expect(saved().attempts).toMatchObject([
    progressV1.attempts[0],
    { startedAt: progressV1.exam.startedAt, durationSec: 3600 },
  ]);
  expect(Object.keys(saved().cards)).toHaveLength(1);
});

test("two decks and study mode in three tabs lose nothing", async () => {
  vi.setSystemTime(new Date("2026-12-23T14:30"));
  save({ state: "be" });
  const work = await openTab("/en/b1/cards/arbeit");
  const home = await openTab("/en/b1/cards/wohnen");
  const study = await openTab("/en/test/study");
  await within(study.root).findByText("Question 1 of 300");

  // Both sessions start before either has rated a card, so they can go over the
  // goal together (D35).
  work.press(START);
  home.press(START);
  work.rate("good", "again");
  study.press("Next");
  home.rate("easy");
  tellOtherTabs();
  work.rate(...times(6, "good"));
  study.press("Next");
  home.rate(...times(5, "good"));
  tellOtherTabs();

  expect(saved().study.positions.general).toBe(2);
  expect(within(study.root).getByText("Question 3 of 300")).toBeDefined();
  expect(await study.numbers()).toEqual({
    streak: 1, keepStreak: false, practiced: 14, due: 0, goal: "14 / 10",
    decks: { arbeit: [8, 0, 0], wohnen: [6, 0, 0] },
  });

  // A session that is open goes on, and a new one is a choice.
  expect(home.text()).toContain("Cards finished: 6 of 10.");
  await study.goTo("/en/b1/cards/reisen");
  expect(study.text()).toContain("You have finished today's cards!");
});

test("the same deck in two tabs: each card counts once", async () => {
  vi.setSystemTime(new Date("2026-12-23T14:30"));
  const one = await openTab("/en/b1/cards/arbeit");
  const two = await openTab("/en/b1/cards/arbeit");
  one.press(START);
  two.press(START);
  const ids = one.rate(...times(10, "good"));
  // The second tab does not know yet, and has the same cards.
  expect(two.rate(...times(9, "easy"), "again")).toEqual(ids);
  tellOtherTabs();

  const { cards, cardDay } = saved();
  const good = { box: 2, due: "2026-12-26" };
  expect(ids.map((id) => cards[id])).toEqual([
    ...Array(9).fill(good),
    { box: 1, due: "2026-12-24" }, // Again always counts
  ]);
  expect(cardDay).toEqual({ day: "2026-12-23", newCards: 10, streak: 1 });
  const numbers = await one.numbers();
  expect(numbers.decks).toEqual({ arbeit: [10, 0, 0] });
  // The session of the second tab is still running.
  expect(await two.numbers()).toEqual({ ...numbers, decks: { arbeit: [10, 0] } });
});

const FULL: Partial<Progress> = {
  ...(progressV1 as object),
  version: 3,
  study: { scope: "state", positions: { general: 136, state: 4 } },
  cards: {
    [firstCards("arbeit", 1)[0]]: { box: 4, due: "2026-12-23" },
    [firstCards("wohnen", 1)[0]]: { box: 1, due: "2026-12-24" },
  },
  newCardLimit: 20,
  cardDay: { day: "2026-12-22", newCards: 7, streak: 6 },
};
const SEEN = {
  streak: 6, keepStreak: true, practiced: 2, due: 1, goal: "0 / 20",
  decks: { arbeit: [0, 1, 1], wohnen: [1, 0, 0] },
};

const NO_CARDS = { practiced: 0, due: 0, decks: {} };

test.each<[string, unknown, Partial<Omit<typeof SEEN, "decks">> & { decks?: object }]>([
  ["study", { scope: "general", positions: { general: -1, state: 4 } }, {}],
  ["cards", { ...FULL.cards, other: { box: 6, due: "2026-12-24" } }, NO_CARDS],
  ["cards", { ...FULL.cards, other: { box: 1, due: "2026-02-30" } }, NO_CARDS],
  ["newCardLimit", 1000, { goal: "0 / 10" }],
  ["cardDay", { day: "2026-12-22", newCards: 7, streak: "6" }, { streak: 0, keepStreak: false }],
  ["cardsByDay", { "2026-12-22": 7, "2026-12-32": 1 }, {}],
])("a damaged field %s (%j) falls back alone, and a card can be rated", async (key, value, seen) => {
  save({ ...FULL, [key]: value });
  const damaged = localStorage.getItem(KEY);
  const { tab, numbers } = await visit("2026-12-23T14:30");
  expect(numbers).toEqual({ ...SEEN, ...seen });

  await tab.goTo("/en/b1/cards/freizeit");
  tab.press(START);
  const [id] = tab.rate("good");
  const expected = { ...emptyProgress(), ...FULL, [key]: emptyProgress()[key as keyof Progress] };
  expect(saved()).toEqual({
    ...expected,
    cards: { ...expected.cards, [id]: { box: 2, due: "2026-12-26" } },
    cardDay: { day: "2026-12-23", newCards: 1, streak: key === "cardDay" ? 1 : 7 },
    cardsByDay: { "2026-12-23": 1 },
  });
  expect(localStorage.getItem(`${KEY}.backup`)).toBe(damaged);
});

const NOT_SAVED = "Your progress cannot be saved in this browser.";

test("with full storage a session goes on, and one rating with space saves them all", async () => {
  vi.setSystemTime(new Date("2026-12-23T14:30"));
  let tab = await reload("/en/b1/cards/alltag");
  tab.press(START);
  tab.rate("good");
  const full = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("full", "QuotaExceededError");
  });
  tab.rate(...times(4, "good"));
  expect(tab.text()).toContain(NOT_SAVED);
  const numbers = { streak: 1, practiced: 5, goal: "5 / 10", decks: { alltag: [5, 0] } };
  expect(await tab.numbers()).toMatchObject(numbers);
  expect(Object.keys(saved().cards)).toHaveLength(1);

  // The session is still open.
  await tab.goTo("/en/b1/cards/alltag");
  full.mockRestore();
  tab.rate("good");
  expect(tab.text()).not.toContain(NOT_SAVED);
  tab = await reload("/en");
  expect(await tab.numbers()).toMatchObject({
    streak: 1, practiced: 6, goal: "6 / 10", decks: { alltag: [6, 0, 0] },
  });
});

test("with blocked storage a whole session works until the reload", async () => {
  const blocked = () => {
    throw new DOMException("blocked", "SecurityError");
  };
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
  vi.setSystemTime(new Date("2026-12-23T14:30"));
  let tab = await reload("/en/b1/cards/alltag");
  expect(tab.text()).toContain(NOT_SAVED);
  tab.press(START);
  tab.rate("again", ...times(9, "easy"), "good");
  expect(h2(tab)).toBe("Session finished");
  expect(await tab.numbers()).toMatchObject({
    streak: 1, practiced: 10, goal: "10 / 10", decks: { alltag: [10, 0, 0] },
  });

  tab = await reload("/en");
  forgetRated();
  expect(await tab.numbers()).toMatchObject({ practiced: 0, goal: "0 / 10" });
});

test("data of a newer version stays untouched, also when it arrives during a session", async () => {
  const newer = JSON.stringify({ version: 4, cards: "another shape" });
  const notice = "Your progress was saved by a newer version of Deutschpass.";
  vi.setSystemTime(new Date("2026-12-23T14:30"));
  const tab = await reload("/en/b1/cards/alltag");
  tab.press(START);
  tab.rate("good", "good");
  expect(tab.text()).not.toContain(notice);

  localStorage.setItem(KEY, newer);
  tellOtherTabs();
  expect(tab.text()).toContain(notice);
  tab.rate(...times(8, "good"));
  expect(h2(tab)).toBe("Session finished");
  expect(localStorage.getItem(KEY)).toBe(newer);
  expect(localStorage.getItem(`${KEY}.backup`)).toBeNull();

  const opened = await reload("/en/b1/cards/alltag");
  forgetRated();
  expect(opened.text()).toContain(notice);
  opened.press(START);
  opened.rate("good");
  expect(await opened.numbers()).toMatchObject({ practiced: 1, goal: "1 / 10" });
  expect(localStorage.getItem(KEY)).toBe(newer);
});
