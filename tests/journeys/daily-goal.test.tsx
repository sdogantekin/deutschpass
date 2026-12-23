import { fireEvent, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { Rating } from "../../src/b1/card";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import progressV1 from "../fixtures/progress-v1.json";
import progressV2 from "../fixtures/progress-v2.json";
import { seededRandom } from "../fixtures/random";
import { DECKS, KEY, openTab, reload, saved, setTime, tellOtherTabs, type Tab } from "./cards";

// The goal, mixed sessions, extra cards, practice rounds, and reports, mixed over
// several days. The expected numbers are worked out by hand from the rules in
// D34 and D39 to D41, never with the functions of the app.

vi.mock("../../src/analytics");

beforeEach(() => {
  localStorage.clear();
  vi.stubEnv("TZ", "Europe/Berlin");
  // The clock stands still until a test moves it. Timers are real.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.spyOn(Math, "random").mockImplementation(seededRandom(1));
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

// The cards can change and grow in number, but these tests count on 9 decks: "9.1"
// is followed by "1.2", and 11 cards of each deck are 99. A tenth deck needs new
// numbers here.
const SORTED = [...DECKS].sort((a, b) => a.order - b.order);
const TOTAL = SORTED.reduce((sum, { cards }) => sum + cards.length, 0);
/** "3.1" is the first card of the third deck. */
const ids = (...places: string[]) =>
  places.map((place) => {
    const [deck, card] = place.split(".").map(Number);
    return SORTED[deck - 1].cards[card - 1].id;
  });
const place = (id: string) => {
  const deck = SORTED.findIndex(({ cards }) => cards.some((card) => card.id === id));
  return `${deck + 1}.${SORTED[deck].cards.findIndex((card) => card.id === id) + 1}`;
};
const deckOf = (number: number) => SORTED[number - 1];
/** The line of a hard word in the report. */
const wordOf = (at: string) => {
  const [id] = ids(at);
  const card = SORTED.flatMap(({ cards }) => cards).find((card) => card.id === id)!;
  return `${card.article ? `${card.article} ` : ""}${card.de}: ${card.en}`;
};

const times = (count: number, rating: Rating) => Array<Rating>(count).fill(rating);
const save = (progress: object) =>
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
const chooseGoal = (tab: Tab, value: string) =>
  fireEvent.change(within(tab.root).getByRole("combobox"), { target: { value } });

/** Opens the page with all decks at this time. */
async function visit(time: string, language: "en" | "tr" = "en") {
  vi.setSystemTime(new Date(time));
  return reload(`/${language}/b1/cards`);
}

/** Presses the button in the box or in a report, which leads to the mixed session. */
async function startMixed(tab: Tab, button: string) {
  tab.press(button);
  await vi.waitFor(() => {
    expect(tab.router.state.location.pathname).toMatch(/\/b1\/mixed$/);
    expect(tab.main().querySelector("article")).not.toBeNull();
  });
}

const rate = (tab: Tab, ...ratings: Rating[]) => tab.rate(...ratings).map(place);

const GOAL_EN = "You have reached today's goal!";
const GOAL_TR = "Bugünkü hedefin tamam!";

test("a week with everything: mixed, a deck, extra cards, practice, a gap, and other goals, in TR and EN", async () => {
  // Monday, first visit. 9 decks give their first card, the first deck also its second.
  let tab = await visit("2027-01-04T18:00");
  expect(tab.box()).toMatchObject({ status: "10 new cards", button: "Start mixed practice" });
  await startMixed(tab, "Start mixed practice");
  const monday = rate(tab, "again", "hard", ...times(6, "good"), "easy", "easy");
  expect(monday).toEqual(["1.1", "2.1", "3.1", "4.1", "5.1", "6.1", "7.1", "8.1", "9.1", "1.2"]);
  expect(rate(tab, "good")).toEqual(["1.1"]); // it came back
  expect(tab.report()).toEqual([
    GOAL_EN,
    "Mixed practice: 10 cards",
    "Remembered: 8",
    "Hard to remember: 1",
    "Not remembered: 1",
    wordOf("1.1"),
    wordOf("2.1"),
    `Cards practiced in all decks: 10 / ${TOTAL}`,
    "2 cards to repeat tomorrow.",
    "Practice the 2 hard words again",
    "See all decks",
  ]);
  const beforePractice = localStorage.getItem(KEY);
  tab.press("Practice the 2 hard words again");
  for (const button of [/^Not remembered/, /^Remembered/, /^Remembered/]) {
    tab.showAnswer();
    tab.press(button);
  }
  expect(tab.report()).toEqual([
    GOAL_EN,
    "You practiced the 2 hard words again.",
    "This was only practice. Your cards come back on the same days as before.",
    "2 cards to repeat tomorrow.",
    "Come back tomorrow.",
    "See all decks",
  ]);
  expect(localStorage.getItem(KEY)).toBe(beforePractice);
  expect(await tab.numbers()).toMatchObject({
    streak: 1, keepStreak: false, practiced: 10, due: 0, goal: "10 / 10",
    decks: { [deckOf(1).id]: [2, 0, 0], [deckOf(9).id]: [1, 0, 0] },
  });

  // Tuesday in Turkish: the second deck, then the card that is left in another deck.
  tab = await visit("2027-01-05T18:00", "tr");
  expect(tab.box()).toMatchObject({ status: "2 tekrar, 10 yeni kart", button: "Karışık çalış" });
  await tab.goTo(`/tr/b1/cards/${deckOf(2).id}`);
  expect(tab.text()).toContain("Tekrar edilecek: 1. Yeni: 10.");
  tab.press("Başla");
  expect(rate(tab, ...times(11, "good"))).toEqual(
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((card) => `2.${card}`),
  );
  expect(tab.report()).toEqual([
    GOAL_TR,
    `${deckOf(2).title.tr}: 11 kart`,
    "Hatırladın: 11",
    "Zor hatırladın: 0",
    "Hatırlamadın: 0",
    `Bu destede çalıştığın kart: 11 / ${deckOf(2).cards.length}`,
    "Bugün çalışabileceğin kartlar: 1 tekrar.",
    "Karışık çalış",
    "Bütün desteleri gör",
  ]);
  await startMixed(tab, "Karışık çalış");
  expect(rate(tab, "hard")).toEqual(["1.1"]);
  expect(tab.report().slice(-3)).toEqual([
    "Yarın 1 kart tekrar edilecek.",
    "Zorlandığın kelimeyi tekrar et",
    "Bütün desteleri gör",
  ]);

  // The hard word waits until tomorrow. Extra cards come from the decks with the
  // fewest started cards, and the language changes in the middle.
  await tab.goTo("/tr/b1/cards");
  expect(tab.box()).toMatchObject({ status: GOAL_TR, button: "10 yeni kart daha çalış" });
  await startMixed(tab, "10 yeni kart daha çalış");
  const extra = rate(tab, ...times(4, "good"));
  await tab.goTo("/en/b1/mixed");
  expect(tab.text()).toContain("Cards finished: 4 of 10.");
  extra.push(...rate(tab, ...times(6, "good")));
  expect(extra).toEqual(["3.2", "4.2", "5.2", "6.2", "7.2", "8.2", "9.2", "1.3", "2.12", "3.3"]);
  expect(tab.report().slice(-4)).toEqual([
    `Cards practiced in all decks: 30 / ${TOTAL}`,
    "1 card to repeat tomorrow.",
    "Come back tomorrow.",
    "See all decks",
  ]);
  expect(await tab.numbers("tr")).toMatchObject({
    streak: 2, practiced: 30, due: 0, goal: "20 / 10",
    decks: { [deckOf(1).id]: [3, 0, 0], [deckOf(2).id]: [12, 0, 0], [deckOf(3).id]: [3, 0, 0] },
  });

  // Wednesday: only a look.
  tab = await visit("2027-01-06T18:00");
  expect(tab.box()).toMatchObject({ status: "1 to repeat, 10 new cards" });
  const wednesday = { streak: 2, keepStreak: true, due: 1, goal: "0 / 10" };
  expect(await tab.numbers()).toMatchObject(wednesday);
  expect(await tab.numbers("tr")).toMatchObject(wednesday);

  // Thursday: the streak is over. A lower goal, two hard words, then a higher goal
  // and a deck.
  tab = await visit("2027-01-07T18:00");
  expect(tab.box()).toMatchObject({ status: "7 to repeat, 10 new cards" });
  chooseGoal(tab, "5");
  expect(tab.box()).toMatchObject({ status: "7 to repeat, 5 new cards" });
  await startMixed(tab, "Start mixed practice");
  expect(rate(tab, "again")).toEqual(["1.1"]); // due since Wednesday
  const thursday = rate(tab, "hard", ...times(5, "good"));
  const [hard] = thursday; // stays in box 2, due on Sunday
  expect(thursday.sort()).toEqual(["3.1", "4.1", "5.1", "6.1", "7.1", "8.1"]);
  expect(rate(tab, ...times(5, "easy"))).toEqual(["4.3", "5.3", "6.3", "7.3", "8.3"]);
  expect(rate(tab, "good")).toEqual(["1.1"]);
  expect(tab.report()).toEqual([
    GOAL_EN,
    "Mixed practice: 12 cards",
    "Remembered: 10",
    "Hard to remember: 1",
    "Not remembered: 1",
    wordOf("1.1"),
    wordOf(hard),
    `Cards practiced in all decks: 35 / ${TOTAL}`,
    "22 cards to repeat tomorrow.", // 11 of the second deck, 10 extra, and 1.1
    "Practice the 2 hard words again",
    "See all decks",
  ]);
  // Forgetting the hard word in the round must not bring it back earlier.
  const beforeRound = localStorage.getItem(KEY);
  tab.press("Practice the 2 hard words again");
  for (const button of [/^Remembered/, /^Not remembered/, /^Remembered/]) {
    tab.showAnswer();
    tab.press(button);
  }
  expect(tab.report()).toContain("22 cards to repeat tomorrow.");
  expect(localStorage.getItem(KEY)).toBe(beforeRound);
  await tab.goTo("/en/b1/cards");
  expect(tab.box().status).toBe(GOAL_EN);
  chooseGoal(tab, "10");
  expect(tab.box()).toMatchObject({ status: "5 new cards", button: "Start mixed practice" });
  await tab.goTo(`/en/b1/cards/${deckOf(7).id}`);
  expect(tab.text()).toContain("To repeat: 0. New: 5.");
  tab.press("Start");
  expect(rate(tab, ...times(5, "easy"))).toEqual(["7.4", "7.5", "7.6", "7.7", "7.8"]);
  // Tomorrow counts all decks, also after a session with one deck.
  expect(tab.report().slice(-4)).toEqual([
    `Cards practiced in this deck: 8 / ${deckOf(7).cards.length}`,
    "22 cards to repeat tomorrow.",
    "Come back tomorrow.",
    "See all decks",
  ]);

  // Friday in Turkish: all 22 due cards, then 20 new ones.
  tab = await visit("2027-01-08T18:00", "tr");
  chooseGoal(tab, "20");
  expect(tab.box()).toMatchObject({ status: "22 tekrar, 20 yeni kart" });
  await startMixed(tab, "Karışık çalış");
  rate(tab, ...times(22, "good"));
  expect(rate(tab, ...times(20, "good"))).toEqual([
    "9.3", "1.4", "3.4", "4.4", "5.4", "6.4", "8.4", "7.9", "2.13",
    "9.4", "1.5", "3.5", "4.5", "5.5", "6.5", "8.5", "7.10", "2.14",
    "9.5", "1.6",
  ]);
  expect(tab.report()).toEqual([
    GOAL_TR,
    "Karışık çalışma: 42 kart",
    "Hatırladın: 42",
    "Zor hatırladın: 0",
    "Hatırlamadın: 0",
    `Bütün destelerde çalıştığın kart: 60 / ${TOTAL}`,
    "Yarın yeni kartlarla devam edebilirsin.",
    "Bütün desteleri gör",
  ]);
  expect(await tab.numbers("tr")).toMatchObject({
    streak: 2, keepStreak: false, practiced: 60, due: 0, goal: "20 / 20",
  });

  // Monday: the 20 new cards of Friday, 1.1, the hard word of Thursday, and the two
  // very easy ones of last Monday, which are known after this.
  tab = await visit("2027-01-11T18:00");
  expect(tab.box()).toMatchObject({ status: "24 to repeat, 20 new cards" });
  await startMixed(tab, "Start mixed practice");
  expect(rate(tab, ...times(24, "good"))).toEqual(expect.arrayContaining(["1.1", "1.2", "9.1", hard]));
  expect(await tab.numbers()).toMatchObject({ streak: 1, practiced: 60, due: 0, goal: "0 / 20" });
  tab = await reload("/en/b1/cards"); // the session was still open
  expect((await tab.numbers()).decks).toMatchObject({
    [deckOf(1).id]: [5, 1, 0], [deckOf(2).id]: [14, 0, 0], [deckOf(9).id]: [4, 1, 0],
  });
});

// progress-v1.json was saved by the app of M1. progress-v2.json was saved by the
// app of the live preview (M2, commit fa85d53), which went on from that file: two
// days with cards, and 10 of 10 new cards on 2026-12-23. Neither is written by hand.
test.each([
  {
    name: "M1", progress: progressV1, status: "10 new cards", button: "Start mixed practice",
    before: 0, day: { newCards: 10, streak: 1 },
    tomorrow: ["Come back tomorrow for new cards."], dueTomorrow: 0,
  },
  {
    name: "the live preview", progress: progressV2, status: GOAL_EN,
    button: "Practice 10 more new cards",
    before: 14, day: { newCards: 20, streak: 2 },
    tomorrow: ["2 cards to repeat tomorrow.", "Come back tomorrow."], dueTomorrow: 2,
  },
])("progress of $name is kept in full, and the mixed session goes on from it", async (user) => {
  const raw = JSON.stringify(user.progress);
  localStorage.setItem(KEY, raw);
  let tab = await visit("2026-12-23T19:10");
  expect(tab.box()).toMatchObject({ status: user.status, button: user.button });
  expect(await tab.numbers()).toMatchObject({ practiced: user.before, due: 0 });
  expect(localStorage.getItem(KEY)).toBe(raw); // reading writes nothing

  await startMixed(tab, user.button);
  const shown = rate(tab, ...times(10, "good"));
  // The decks without a started card come first.
  const old = "cards" in user.progress ? user.progress.cards : {};
  const untouched = SORTED.flatMap(({ cards }, index) =>
    cards.some(({ id }) => id in old) ? [] : [`${index + 1}.1`],
  );
  expect(shown.slice(0, untouched.length)).toEqual(untouched);
  expect(tab.report().slice(-2 - user.tomorrow.length)).toEqual([
    `Cards practiced in all decks: ${user.before + 10} / ${TOTAL}`,
    ...user.tomorrow,
    "See all decks",
  ]);

  // Only the cards and the day have changed, and no old card.
  const added = Object.fromEntries(ids(...shown).map((id) => [id, { box: 2, due: "2026-12-26" }]));
  expect(Object.keys(added).filter((id) => id in old)).toEqual([]);
  expect(saved()).toEqual({
    ...emptyProgress(),
    ...user.progress,
    version: 2,
    cards: { ...old, ...added },
    cardDay: { day: "2026-12-23", ...user.day },
  });
  expect(localStorage.getItem(`${KEY}.backup`)).toBeNull();

  tab = await visit("2026-12-24T08:00");
  expect(await tab.numbers()).toMatchObject({
    streak: user.day.streak, keepStreak: true, due: user.dueTomorrow, goal: "0 / 10",
  });
  await tab.goTo("/en");
  expect(tab.text()).toContain("Questions answered: 32");
});

test("99 cards are due after a long break: sessions of 40 until nothing is left", async () => {
  // 11 cards of each deck, card 1 due first and card 11 last.
  const cards: Progress["cards"] = {};
  for (const deck of SORTED) {
    deck.cards.slice(0, 11).forEach(({ id }, index) => {
      cards[id] = { box: 2, due: `2026-11-${10 + index}` };
    });
  }
  save({ cards, cardDay: { day: "2026-11-09", newCards: 0, streak: 7 } });
  let tab = await visit("2027-01-04T18:00");
  expect(await tab.numbers()).toMatchObject({ streak: 0, keepStreak: false, due: 99 });
  expect(tab.box()).toEqual({
    status: "99 to repeat, 10 new cards", button: "Start mixed practice", hasMaxDue: true,
  });

  await startMixed(tab, "Start mixed practice");
  const first = rate(tab, "again", ...times(39, "good"));
  const cardNumbers = first.map((at) => Number(at.split(".")[1]));
  expect(cardNumbers).toEqual([...cardNumbers].sort((a, b) => a - b));
  expect(cardNumbers.at(-1)).toBe(5); // 4 whole days, then 4 of the fifth
  expect(rate(tab, ...times(10, "easy")).every((at) => /\.1[23]$/.test(at))).toBe(true);
  expect(rate(tab, "easy")).toEqual([first[0]]);
  // 59 are still due, and the forgotten one is due tomorrow.
  expect(tab.report().slice(-3)).toEqual([
    "60 cards to repeat tomorrow.",
    "Practice the hard word again",
    "See all decks",
  ]);

  // The practice round leads to the rest, in Turkish.
  await tab.goTo("/tr/b1/mixed");
  tab.press("Zorlandığın kelimeyi tekrar et");
  tab.showAnswer();
  tab.press(/^Hatırladım/);
  expect(tab.report()).toContain("Bugün çalışabileceğin kartlar: 59 tekrar.");
  await tab.goTo("/tr/b1/cards");
  expect(tab.box()).toEqual({ status: "59 tekrar", button: "Karışık çalış", hasMaxDue: true });
  await tab.goTo("/tr/b1/mixed");
  await startMixed(tab, "Karışık çalış");
  const second = rate(tab, ...times(40, "good"));
  expect(tab.report()).toContain("Bugün çalışabileceğin kartlar: 19 tekrar.");
  await startMixed(tab, "Karışık çalış");
  const third = rate(tab, ...times(19, "good"));
  expect(tab.report().slice(-3)).toEqual([
    "Yarın 1 kart tekrar edilecek.",
    "Yarın yine gel.",
    "Bütün desteleri gör",
  ]);
  // Every due card once.
  expect(ids(...first, ...second, ...third).sort()).toEqual(Object.keys(cards).sort());

  tab = await reload("/en/b1/cards");
  expect(tab.box()).toEqual({
    status: GOAL_EN, button: "Practice 10 more new cards", hasMaxDue: false,
  });
  expect(await tab.numbers()).toMatchObject({ streak: 1, practiced: 109, due: 0, goal: "10 / 10" });
});

test("the last new cards of all decks, then only repeats", async () => {
  // 57 cards are new: the last 7 of the first three decks and the last 6 of the
  // others. All cards before them are known and not due for a long time.
  const newIn = SORTED.map((_, index) => (index < 3 ? 7 : 6));
  const known = SORTED.flatMap(({ cards }, index) => cards.slice(0, -newIn[index]));
  const cards = Object.fromEntries(known.map(({ id }) => [id, { box: 5, due: "2027-12-31" }]));
  save({ newCardLimit: 30, cards });
  let tab = await visit("2027-01-04T18:00");
  expect(tab.box().status).toBe("30 new cards");

  const shown: string[] = [];
  for (const [button, count] of [
    ["Start mixed practice", 30],
    ["Practice 10 more new cards", 10],
    ["Practice 10 more new cards", 10],
    ["Practice 7 more new cards", 7],
  ] as const) {
    await startMixed(tab, button);
    const session = rate(tab, ...times(count, "easy"));
    shown.push(...session);
    // The decks take turns, as long as they have new cards.
    const from = (places: string[]) =>
      SORTED.map((_, deck) => places.filter((at) => at.startsWith(`${deck + 1}.`)).length);
    const inSession = from(session);
    const open = inSession.filter((_, deck) => from(shown)[deck] < newIn[deck]);
    expect(Math.min(...open, Infinity)).toBeGreaterThanOrEqual(Math.max(...inSession) - 1);

    if (shown.length < 57) {
      expect(tab.report()).toContain("Come back tomorrow for new cards.");
      expect(await tab.numbers()).toMatchObject({
        practiced: known.length + shown.length, goal: `${shown.length} / 30`,
      });
    }
  }
  const allStarted = "You have started all cards. Each card comes back when it is time to repeat it.";
  expect(tab.report().slice(-3)).toEqual(["No cards to repeat tomorrow.", allStarted, "See all decks"]);
  const isNew = ({ id }: { id: string }) => !(id in cards);
  expect(ids(...shown).sort()).toEqual(
    SORTED.flatMap((deck) => deck.cards.filter(isNew).map(({ id }) => id)).sort(),
  );

  const { due, goal, decks } = await tab.numbers();
  expect({ due, goal }).toEqual({ due: 0, goal: undefined });
  expect(decks).toEqual(
    Object.fromEntries(
      SORTED.map((deck, index) => [deck.id, [newIn[index], deck.cards.length - newIn[index], 0]]),
    ),
  );
  expect(tab.text()).toContain(allStarted);
  expect(within(tab.root).queryByRole("combobox")).toBeNull();
  expect(tab.box()).toEqual({
    status: "You have no cards to repeat today.", button: undefined, hasMaxDue: false,
  });
  for (const url of ["/en/b1/mixed", `/en/b1/cards/${deckOf(1).id}`]) {
    await tab.goTo(url);
    expect(tab.main().querySelector("h2")!.textContent).toBe("Done for today");
    expect(tab.main().querySelector("button")).toBeNull();
  }

  // These cards are due 7 days later, and no new ones come with them.
  tab = await visit("2027-01-11T18:00");
  expect(tab.box()).toEqual({ status: "57 to repeat", button: "Start mixed practice", hasMaxDue: true });
});

test("the same mixed session in two tabs, with a practice round and extra cards at the same time", async () => {
  vi.setSystemTime(new Date("2027-01-04T18:00"));
  const one = await openTab("/en/b1/cards");
  const two = await openTab("/tr/b1/cards");
  await startMixed(one, "Start mixed practice");
  await startMixed(two, "Karışık çalış");
  const cards = one.rate("hard", ...times(9, "good"));
  tellOtherTabs();
  expect(two.rate(...times(10, "easy"))).toEqual(cards);
  tellOtherTabs();

  // Each report has the ratings of its own tab, but the same progress.
  expect(one.report()).toEqual(expect.arrayContaining([
    "Remembered: 9", "Hard to remember: 1",
    `Cards practiced in all decks: 10 / ${TOTAL}`, "1 card to repeat tomorrow.",
  ]));
  expect(two.report()).toEqual(expect.arrayContaining([
    GOAL_TR, "Hatırladın: 10", "Zor hatırladın: 0",
    `Bütün destelerde çalıştığın kart: 10 / ${TOTAL}`, "Yarın 1 kart tekrar edilecek.",
  ]));
  expect(saved().cardDay).toEqual({ day: "2027-01-04", newCards: 10, streak: 1 });

  // A practice round in one tab, while the other one goes on with extra cards.
  one.press("Practice the hard word again");
  await two.goTo("/tr/b1/cards");
  await startMixed(two, "10 yeni kart daha çalış");
  two.rate("again", ...times(9, "good"), "good");
  tellOtherTabs();
  const stored = localStorage.getItem(KEY);
  one.showAnswer();
  one.press(/^Remembered/);
  expect(localStorage.getItem(KEY)).toBe(stored);
  expect(one.report()).toContain("2 cards to repeat tomorrow.");
  expect(await one.numbers()).toMatchObject({ practiced: 20, due: 0, goal: "20 / 10" });

  // Another goal in one tab is there at once in the other one.
  chooseGoal(one, "30");
  tellOtherTabs();
  await two.goTo("/tr/b1/cards");
  expect(two.box()).toMatchObject({ status: "10 yeni kart", button: "Karışık çalış" });

  // After midnight, both offer the cards of the new day.
  setTime("2027-01-05T00:00");
  expect(one.box().status).toBe("2 to repeat, 30 new cards");
  expect(two.box().status).toBe("2 tekrar, 30 yeni kart");
});
