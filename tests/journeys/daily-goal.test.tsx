import { waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { Rating } from "../../src/b1/card";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import progressV1 from "../fixtures/progress-v1.json";
import progressV2 from "../fixtures/progress-v2.json";
import { seededRandom } from "../fixtures/random";
import { DECKS, KEY, openTab, reload, saved, setTime, tellOtherTabs, type Tab } from "./cards";

// The 10 new cards of a day, mixed sessions, extra cards, practice rounds, and reports, mixed over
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
// is followed by "1.2", and 11 cards of each deck are 99. So the app gets only the
// first 9, no matter how many there are.
vi.mock("../../src/b1/decks", async (original) => {
  const all = await original<typeof import("../../src/b1/decks")>();
  const nine = all.DECKS.slice(0, 9);
  return {
    DECKS: nine,
    ALL_CARDS: nine.flatMap(({ cards }) => cards),
    findDeck: (id: string) => nine.find((deck) => deck.id === id),
  };
});
vi.mock("../../src/content-facts", async (original) => {
  const facts = await original<typeof import("../../src/content-facts")>();
  const nine = facts.FACTS.decks.slice(0, 9);
  return {
    ...facts,
    FACTS: { ...facts.FACTS, decks: nine },
    CARD_IDS: nine.flatMap(({ cards }) => cards),
  };
});
const SORTED = [...DECKS].sort((a, b) => a.order - b.order).slice(0, 9);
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

/** Opens the page with all decks at this time. */
async function visit(time: string, language: "en" | "tr" = "en") {
  vi.setSystemTime(new Date(time));
  return reload(`/${language}/b1`);
}

/** Presses the button in the box or in a report, which leads to the mixed session. */
async function startMixed(tab: Tab, button: string) {
  tab.press(button);
  await waitFor(() => {
    expect(tab.router.state.location.pathname).toMatch(/\/b1\/mixed$/);
    expect(tab.main().querySelector("article")).not.toBeNull();
  });
}

const rate = (tab: Tab, ...ratings: Rating[]) => tab.rate(...ratings).map(place);

const BOX_EN = "You have finished today's cards!";
const BOX_TR = "Bugünkü kartların tamam!";

test("a week with everything: mixed, a deck, extra cards, practice, and a gap, in TR and EN", async () => {
  // Monday, first visit. 9 decks give their first card, the first deck also its second.
  let tab = await visit("2027-01-04T18:00");
  expect(tab.box()).toMatchObject({ button: "Start" });
  await startMixed(tab, "Start");
  const monday = rate(tab, "again", "again", ...times(8, "good"));
  expect(monday).toEqual(["1.1", "2.1", "3.1", "4.1", "5.1", "6.1", "7.1", "8.1", "9.1", "1.2"]);
  expect(rate(tab, "good", "good")).toEqual(["1.1", "2.1"]); // they came back
  expect(tab.report()).toEqual([
    BOX_EN,
    "Mixed deck: 10 cards",
    "Knew it: 8",
    "Didn't know: 2",
    wordOf("1.1"),
    wordOf("2.1"),
    `You have started 10 of ${TOTAL} words.`,
    "2 cards to repeat tomorrow.",
    "Practice the 2 words you didn't know",
    "See all decks",
  ]);
  const beforePractice = localStorage.getItem(KEY);
  tab.press("Practice the 2 words you didn't know");
  for (const button of ["No", "Yes", "Yes"]) {
    tab.showAnswer();
    tab.press(button);
  }
  expect(tab.report()).toEqual([
    "You practiced the 2 words you didn't know.",
    "2 cards are waiting tomorrow.",
    "See all decks",
  ]);
  expect(localStorage.getItem(KEY)).toBe(beforePractice);
  expect(await tab.numbers()).toMatchObject({
    streak: 1, keepStreak: false, practiced: 10, due: 0, goal: "10 / 10",
    decks: { [deckOf(1).id]: [2, 0, 0], [deckOf(9).id]: [1, 0, 0] },
  });

  // Tuesday in Turkish: the second deck, then the card that is left in another deck.
  tab = await visit("2027-01-05T18:00", "tr");
  expect(tab.box()).toMatchObject({ status: "10 yeni kelime, 2 tekrar", button: "Başla" });
  await tab.goTo(`/tr/b1/cards/${deckOf(2).id}`);
  tab.press("Bugünkü 11 kartı çalış");
  expect(rate(tab, ...times(11, "good"))).toEqual(
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((card) => `2.${card}`),
  );
  expect(tab.report()).toEqual([
    `${deckOf(2).title.tr}: 11 kart`,
    "Bildim: 11",
    "Bilemedim: 0",
    `${deckOf(2).cards.length} kelimeden 11 tanesine başladın.`,
    "Bugün çalışabileceğin kartlar: 1 tekrar.",
    "Karışık desteyle devam et",
    "Bütün desteleri gör",
  ]);
  await startMixed(tab, "Karışık desteyle devam et");
  expect(rate(tab, "again", "good")).toEqual(["1.1", "1.1"]);
  expect(tab.report().slice(-3)).toEqual([
    "Yarın 1 kart tekrar edilecek.",
    "Bilemediğin kelimeyi tekrar et",
    "Bütün desteleri gör",
  ]);

  // The hard word waits until tomorrow. Extra cards come from the decks with the
  // fewest started cards, and the language changes in the middle.
  await tab.goTo("/tr/b1");
  expect(tab.box()).toMatchObject({ status: BOX_TR, button: "10 yeni kelime daha çalış" });
  await startMixed(tab, "10 yeni kelime daha çalış");
  const extra = rate(tab, ...times(4, "good"));
  await tab.goTo("/en/b1/mixed");
  expect(tab.text()).toContain("Cards finished: 4 of 10.");
  extra.push(...rate(tab, ...times(6, "good")));
  expect(extra).toEqual(["3.2", "4.2", "5.2", "6.2", "7.2", "8.2", "9.2", "1.3", "2.12", "3.3"]);
  expect(tab.report().slice(-4)).toEqual([
    `You have started 30 of ${TOTAL} words.`,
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
  expect(tab.box()).toMatchObject({ status: "10 new words, 1 to repeat" });
  const wednesday = { streak: 2, keepStreak: true, due: 1, goal: "0 / 10" };
  expect(await tab.numbers()).toMatchObject(wednesday);
  expect(await tab.numbers("tr")).toMatchObject(wednesday);

  // Monday, a week after the first visit: the streak is over, and the cards that were
  // known then are due. Two hard words, then extra cards of a deck.
  tab = await visit("2027-01-11T18:00");
  expect(tab.box()).toMatchObject({ status: "10 new words, 10 to repeat" });
  await startMixed(tab, "Start");
  expect(rate(tab, "again", "good")).toEqual(["1.1", "2.1"]); // due since last week
  const knownBefore = rate(tab, "again", ...times(7, "good"));
  const [hard] = knownBefore;
  expect(knownBefore.sort()).toEqual(["1.2", "3.1", "4.1", "5.1", "6.1", "7.1", "8.1", "9.1"]);
  expect(rate(tab, ...times(10, "good"))).toEqual([
    "4.3", "5.3", "6.3", "7.3", "8.3", "9.3", "1.4", "3.4", "2.13", "4.4",
  ]);
  expect(rate(tab, "good", "good")).toEqual(["1.1", hard]);
  expect(tab.report()).toEqual([
    BOX_EN,
    "Mixed deck: 20 cards",
    "Knew it: 18",
    "Didn't know: 2",
    wordOf("1.1"),
    wordOf(hard),
    `You have started 40 of ${TOTAL} words and learned 7.`,
    "22 cards to repeat tomorrow.", // 10 of the second deck, 10 extra, and the hard words
    "Practice the 2 words you didn't know",
    "See all decks",
  ]);
  // A practice round must not change when they come back.
  const beforeRound = localStorage.getItem(KEY);
  tab.press("Practice the 2 words you didn't know");
  for (const button of ["Yes", "No", "Yes"]) {
    tab.showAnswer();
    tab.press(button);
  }
  expect(tab.report()).toContain("22 cards are waiting tomorrow.");
  expect(localStorage.getItem(KEY)).toBe(beforeRound);
  await tab.goTo("/en/b1");
  expect(tab.box().status).toBe(BOX_EN);
  await tab.goTo(`/en/b1/cards/${deckOf(7).id}`);
  tab.press("Study 10 more new words");
  expect(rate(tab, ...times(10, "good"))).toEqual(
    [4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((card) => `7.${card}`),
  );
  // Tomorrow counts all decks, also after a session with one deck.
  expect(tab.report().slice(-4)).toEqual([
    expect.stringContaining(`You have started 13 of ${deckOf(7).cards.length} words`),
    "22 cards to repeat tomorrow.",
    "Come back tomorrow.",
    "See all decks",
  ]);

  // Tuesday in Turkish: all 22 due cards, then 10 new ones.
  tab = await visit("2027-01-12T18:00", "tr");
  expect(tab.box()).toMatchObject({ status: "10 yeni kelime, 22 tekrar" });
  await startMixed(tab, "Başla");
  rate(tab, ...times(22, "good"));
  expect(rate(tab, ...times(10, "good"))).toEqual([
    "5.4", "6.4", "8.4", "9.4", "1.5", "3.5", "4.5", "2.14", "7.14", "5.5",
  ]);
  expect(tab.report()).toEqual([
    BOX_TR,
    "Karışık deste: 32 kart",
    "Bildim: 32",
    "Bilemedim: 0",
    `${TOTAL} kelimeden 60 tanesine başladın, 27 tanesini öğrendin.`,
    "Yarın yeni kelimelerle devam edebilirsin.",
    "Bütün desteleri gör",
  ]);
  expect(await tab.numbers("tr")).toMatchObject({
    streak: 2, keepStreak: false, practiced: 60, due: 0, goal: "10 / 10",
  });

  // The Monday after: the 20 new cards of last Monday, 2.1, and its two hard words.
  tab = await visit("2027-01-18T18:00");
  expect(tab.box()).toMatchObject({ status: "10 new words, 23 to repeat" });
  await startMixed(tab, "Start");
  expect(rate(tab, ...times(23, "good"))).toEqual(expect.arrayContaining(["1.1", "2.1", "4.3", "7.13", hard]));
  expect(await tab.numbers()).toMatchObject({ streak: 1, practiced: 60, due: 0, goal: "0 / 10" });
  tab = await reload("/en/b1"); // the session was still open
  // The hard word is the only one of its deck that is not known yet.
  const known = (deck: number, count: number) =>
    hard.startsWith(`${deck}.`) ? count - 1 : count;
  expect((await tab.numbers()).decks).toMatchObject({
    [deckOf(1).id]: [5 - known(1, 3), known(1, 3), 0],
    [deckOf(2).id]: [1, 13, 0],
    [deckOf(9).id]: [4 - known(9, 3), known(9, 3), 0],
  });
});

// progress-v1.json was saved by the app of M1. progress-v2.json was saved by the
// app of the live preview (M2, commit fa85d53), which went on from that file: two
// days with cards, and 10 of 10 new cards on 2026-12-23. Neither is written by hand.
test.each([
  {
    name: "M1", progress: progressV1, status: undefined, button: "Start",
    before: 0, day: { newCards: 10, streak: 1 },
    tomorrow: ["Come back tomorrow for new words."], dueTomorrow: 0,
  },
  {
    name: "the live preview", progress: progressV2, status: BOX_EN,
    button: "Study 10 more new words",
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
    `You have started ${user.before + 10} of ${TOTAL} words.`,
    ...user.tomorrow,
    "See all decks",
  ]);

  // Only the cards and the day have changed, and no old card.
  const added = Object.fromEntries(ids(...shown).map((id) => [id, { box: 3, due: "2026-12-30" }]));
  expect(Object.keys(added).filter((id) => id in old)).toEqual([]);
  expect(saved()).toEqual({
    ...emptyProgress(),
    ...user.progress,
    version: 4,
    cards: { ...old, ...added },
    cardDay: { day: "2026-12-23", ...user.day },
    cardsByDay: { "2026-12-23": 10 }, // no number is made up for earlier cards
  });
  expect(localStorage.getItem(`${KEY}.backup`)).toBeNull();

  tab = await visit("2026-12-24T08:00");
  expect(await tab.numbers()).toMatchObject({
    streak: user.day.streak, keepStreak: true, due: user.dueTomorrow, goal: "0 / 10",
  });
  await tab.goTo("/en");
  expect(tab.text()).toContain("32 / 310 questions");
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
    status: "10 new words, 99 to repeat", button: "Start", hasMaxDue: true,
  });

  await startMixed(tab, "Start");
  const first = rate(tab, "again", ...times(39, "good"));
  const cardNumbers = first.map((at) => Number(at.split(".")[1]));
  expect(cardNumbers).toEqual([...cardNumbers].sort((a, b) => a - b));
  expect(cardNumbers.at(-1)).toBe(5); // 4 whole days, then 4 of the fifth
  expect(rate(tab, ...times(10, "good")).every((at) => /\.1[23]$/.test(at))).toBe(true);
  expect(rate(tab, "good")).toEqual([first[0]]);
  // 59 are still due, and the forgotten one is due tomorrow.
  expect(tab.report().slice(-3)).toEqual([
    "60 cards to repeat tomorrow.",
    "Practice the word you didn't know",
    "See all decks",
  ]);

  // The practice round leads to the rest, in Turkish.
  await tab.goTo("/tr/b1/mixed");
  tab.press("Bilemediğin kelimeyi tekrar et");
  tab.showAnswer();
  tab.press("Evet");
  expect(tab.report()).toContain("Bugün çalışabileceğin kartlar: 59 tekrar.");
  await tab.goTo("/tr/b1");
  expect(tab.box()).toEqual({ status: "Kalan: 59 tekrar", button: "Devam et", hasMaxDue: true });
  await tab.goTo("/tr/b1/mixed");
  await startMixed(tab, "Karışık desteyle devam et");
  const second = rate(tab, ...times(40, "good"));
  expect(tab.report()).toContain("Bugün çalışabileceğin kartlar: 19 tekrar.");
  await startMixed(tab, "Karışık desteyle devam et");
  const third = rate(tab, ...times(19, "good"));
  expect(tab.report().slice(-3)).toEqual([
    "Yarın 1 kart tekrar edilecek.",
    "Yarın yine gel.",
    "Bütün desteleri gör",
  ]);
  // Every due card once.
  expect(ids(...first, ...second, ...third).sort()).toEqual(Object.keys(cards).sort());

  tab = await reload("/en/b1");
  expect(tab.box()).toEqual({
    status: BOX_EN, button: "Study 10 more new words", hasMaxDue: false,
  });
  expect(await tab.numbers()).toMatchObject({ streak: 1, practiced: 109, due: 0, goal: "10 / 10" });
});

test("the last new cards of all decks, then only repeats", async () => {
  // 57 cards are new: the last 7 of the first three decks and the last 6 of the
  // others. All cards before them are known and not due for a long time.
  const newIn = SORTED.map((_, index) => (index < 3 ? 7 : 6));
  const known = SORTED.flatMap(({ cards }, index) => cards.slice(0, -newIn[index]));
  const cards = Object.fromEntries(known.map(({ id }) => [id, { box: 5, due: "2027-12-31" }]));
  save({ cards });
  let tab = await visit("2027-01-04T18:00");
  expect(tab.text()).toContain("Today: 10 new words");

  const shown: string[] = [];
  for (const [button, count] of [
    ["Start", 10],
    ["Study 10 more new words", 10],
    ["Study 10 more new words", 10],
    ["Study 10 more new words", 10],
    ["Study 10 more new words", 10],
    ["Study 7 more new words", 7],
  ] as const) {
    await startMixed(tab, button);
    const session = rate(tab, ...times(count, "good"));
    shown.push(...session);
    // The decks take turns, as long as they have new cards.
    const from = (places: string[]) =>
      SORTED.map((_, deck) => places.filter((at) => at.startsWith(`${deck + 1}.`)).length);
    const inSession = from(session);
    const open = inSession.filter((_, deck) => from(shown)[deck] < newIn[deck]);
    expect(Math.min(...open, Infinity)).toBeGreaterThanOrEqual(Math.max(...inSession) - 1);

    if (shown.length < 57) {
      expect(tab.report()).toContain("Come back tomorrow for new words.");
      expect(await tab.numbers()).toMatchObject({
        practiced: known.length + shown.length, goal: `${shown.length} / 10`,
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
  expect({ due, goal }).toEqual({ due: 0, goal: "57 / 10" });
  expect(decks).toEqual(
    Object.fromEntries(
      SORTED.map((deck, index) => [deck.id, [newIn[index], deck.cards.length - newIn[index], 0]]),
    ),
  );
  expect(tab.box()).toEqual({
    status: "You have finished today's cards!", button: undefined, hasMaxDue: false,
  });
  for (const url of ["/en/b1/mixed", `/en/b1/cards/${deckOf(1).id}`]) {
    await tab.goTo(url);
    expect(tab.main().querySelector("h2")!.textContent).toBe("You have finished today's cards!");
    expect(tab.main().querySelector("button")).toBeNull();
  }

  // These cards are due 7 days later, and no new ones come with them.
  tab = await visit("2027-01-11T18:00");
  expect(tab.box()).toEqual({ status: "57 to repeat", button: "Start", hasMaxDue: true });
});

test("the same mixed session in two tabs, with a practice round and extra cards at the same time", async () => {
  vi.setSystemTime(new Date("2027-01-04T18:00"));
  const one = await openTab("/en/b1");
  const two = await openTab("/tr/b1");
  await startMixed(one, "Start");
  await startMixed(two, "Başla");
  const cards = one.rate("again", ...times(9, "good"));
  one.rate("good"); // the first card again
  tellOtherTabs();
  expect(two.rate(...times(10, "good"))).toEqual(cards);
  tellOtherTabs();

  // Each report has the ratings of its own tab, but the same progress.
  expect(one.report()).toEqual(expect.arrayContaining([
    "Knew it: 9", "Didn't know: 1",
    `You have started 10 of ${TOTAL} words.`, "1 card to repeat tomorrow.",
  ]));
  expect(two.report()).toEqual(expect.arrayContaining([
    BOX_TR, "Bildim: 10", "Bilemedim: 0",
    `${TOTAL} kelimeden 10 tanesine başladın.`, "Yarın 1 kart tekrar edilecek.",
  ]));
  expect(saved().cardDay).toEqual({ day: "2027-01-04", newCards: 10, streak: 1 });

  // A practice round in one tab, while the other one goes on with extra cards.
  one.press("Practice the word you didn't know");
  await two.goTo("/tr/b1");
  await startMixed(two, "10 yeni kelime daha çalış");
  two.rate("again", ...times(9, "good"), "good");
  tellOtherTabs();
  const stored = localStorage.getItem(KEY);
  one.showAnswer();
  one.press("Yes");
  expect(localStorage.getItem(KEY)).toBe(stored);
  expect(one.report()).toContain("2 cards are waiting tomorrow.");
  expect(await one.numbers()).toMatchObject({ practiced: 20, due: 0, goal: "20 / 10" });

  await two.goTo("/tr/b1");

  // After midnight, both offer the cards of the new day.
  setTime("2027-01-05T00:00");
  expect(one.box().status).toBe("10 new words, 2 to repeat");
  expect(two.box().status).toBe("10 yeni kelime, 2 tekrar");
});

test.each([5, 20, 30] as const)("with %i new words a day from an older version, there are 10, and the value stays", async (newCardLimit) => {
  save({ newCardLimit });
  let tab = await visit("2027-01-04T18:00");
  expect(tab.text()).toContain("Today: 10 new words");
  expect(tab.main().querySelector("select")).toBeNull();
  await startMixed(tab, "Start");
  rate(tab, ...times(10, "good"));
  expect(tab.report()).toContain(BOX_EN);
  tab = await reload("/en/b1");
  await startMixed(tab, "Study 10 more new words");
  rate(tab, ...times(10, "good"));
  expect(await tab.numbers()).toMatchObject({ practiced: 20, goal: "20 / 10" });
  expect(saved()).toMatchObject({ version: 4, newCardLimit });

  tab = await visit("2027-01-05T18:00", "tr");
  expect(tab.text()).toContain("Bugün: 10 yeni kelime");
  expect(saved().newCardLimit).toBe(newCardLimit);
});
