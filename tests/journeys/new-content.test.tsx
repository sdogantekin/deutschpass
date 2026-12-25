import { waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { FACTS } from "../../src/content-facts";
import { emptyProgress } from "../../src/progress/progress";
import progressV4 from "../fixtures/progress-v4.json";
import { seededRandom } from "../fixtures/random";
import { DECKS, KEY, reload, saved, type Tab } from "./cards";

// New decks and lessons for users who have learned with the old ones. The saved
// progress is from the app of M3e, with 9 decks and 20 lessons, after three days of
// real use. No test counts on how many decks or lessons there are now.

vi.mock("../../src/analytics");

beforeEach(() => {
  localStorage.clear();
  vi.stubEnv("TZ", "Europe/Berlin");
  // The clock stands still until a test moves it. Timers are real.
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-25T10:00") });
  vi.spyOn(Math, "random").mockImplementation(seededRandom(1));
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const OLD_DECKS = [
  "arbeit", "wohnen", "gesundheit", "behoerden", "alltag", "reisen", "bildung",
  "freizeit", "einkaufen",
];
const OLD_LESSONS = [
  "satzbau", "vergangenheit", "zukunft", "modalverben", "konjunktiv-ii", "passiv",
  "faelle-und-pronomen", "adjektive", "relativsaetze", "nebensaetze", "infinitiv-mit-zu",
  "saetze-verbinden", "praepositionen", "verben-mit-praepositionen", "arbeit-und-bewerbung",
  "gesundheit-und-alltag", "wohnen-umwelt-verkehr", "reisen-medien-beziehungen",
  "schreiben", "sprechen",
];
const NEW_DECKS = DECKS.filter(({ id }) => !OLD_DECKS.includes(id));
const deckOf = (cardId: string) => DECKS.find(({ cards }) => cards.some(({ id }) => id === cardId))!.id;

/** Each card is from another new deck. */
function expectTurns(cardIds: string[]) {
  const decks = cardIds.map(deckOf);
  expect(new Set(decks).size).toBe(decks.length);
  expect(decks.filter((id) => OLD_DECKS.includes(id))).toEqual([]);
}

async function startMixed(tab: Tab, button: string) {
  tab.press(button);
  await waitFor(() => expect(tab.main().querySelector("article")).not.toBeNull());
}
/** The lesson that the page offers next. */
const offeredLesson = (tab: Tab) =>
  within(tab.main()).getByRole("link", { name: "Start the lesson" }).getAttribute("href")!.split("/").at(-1)!;

test("old progress: cards of the new decks come right after the due ones, and nothing old changes", async () => {
  localStorage.setItem(KEY, JSON.stringify(progressV4));
  let tab = await reload("/en/b1");
  const next = offeredLesson(tab);
  expect(FACTS.tips.map(({ slug }) => slug)).toContain(next);
  expect(Object.keys(progressV4.tips)).not.toContain(next);

  const old = Object.keys(progressV4.cards);
  const due = Object.entries(progressV4.cards).filter(([, card]) => card.due <= "2026-12-25").map(([id]) => id);
  await startMixed(tab, "Start");
  const shown = tab.rate("good", "good");
  await tab.goTo("/tr/b1/mixed"); // the session goes on in the other language
  while (tab.main().querySelector("article")) shown.push(...tab.rate("good"));
  expect(shown.slice(0, due.length).sort()).toEqual(due.sort());
  const fresh = shown.slice(due.length);
  expect(fresh).toHaveLength(10);
  expect(fresh.filter((id) => old.includes(id))).toEqual([]);
  // Every deck without a started card gets its turn first.
  expectTurns(fresh.slice(0, NEW_DECKS.length));

  const { cards, cardDay, cardsByDay, ...rest } = saved();
  expect(rest).toEqual({ ...progressV4, cards: undefined, cardDay: undefined, cardsByDay: undefined });
  expect(cards).toMatchObject(
    Object.fromEntries(Object.entries(progressV4.cards).filter(([id]) => !due.includes(id))),
  );
  expect(Object.keys(cards).sort()).toEqual([...old, ...fresh].sort());
  expect(cardDay).toEqual({ day: "2026-12-25", newCards: 10, streak: 2 });
  expect(cardsByDay).toEqual({ ...progressV4.cardsByDay, "2026-12-25": shown.length });

  tab = await reload("/tr/b1");
  expect(await tab.numbers("tr")).toMatchObject({ practiced: old.length + 10, due: 0, goal: "10 / 10" });
  vi.setSystemTime(new Date("2026-12-26T10:00"));
  tab = await reload("/en/b1");
  expect(await tab.numbers()).toMatchObject({ streak: 2, keepStreak: true, goal: "0 / 10" });
});

test("all old words and lessons done: only new ones come, and later nothing is left", async () => {
  const learned = (decks: typeof DECKS) =>
    Object.fromEntries(
      decks.flatMap(({ cards }) => cards).map(({ id }) => [id, { box: 5, due: "2027-01-20" }]),
    );
  const oldCards = learned(DECKS.filter((deck) => !NEW_DECKS.includes(deck)));
  const base = {
    ...emptyProgress(),
    cardDay: { day: "2026-12-24", newCards: 3, streak: 1 },
    cardsByDay: { "2026-12-24": 3 },
    tips: Object.fromEntries(OLD_LESSONS.map((slug) => [slug, "2026-12-24"])),
  };
  localStorage.setItem(KEY, JSON.stringify({ ...base, cards: oldCards }));
  let tab = await reload("/en/b1");
  expect(OLD_LESSONS).not.toContain(offeredLesson(tab));
  expect(await tab.numbers()).toMatchObject({ practiced: Object.keys(oldCards).length, due: 0 });

  // An old deck has nothing to do, and a new one starts.
  await tab.goTo(`/en/b1/cards/${OLD_DECKS[0]}`);
  expect(tab.main().querySelector("button")).toBeNull();
  await tab.goTo(`/en/b1/cards/${NEW_DECKS[0].id}`);
  expect(tab.main().querySelector(".sticky-bar button")).not.toBeNull();
  await tab.goTo("/en/b1");
  await startMixed(tab, "Start");
  const shown = tab.rate(...Array<"good">(10).fill("good"));
  expect(tab.main().querySelector("article")).toBeNull();
  expectTurns(shown.slice(0, NEW_DECKS.length));
  expect(tab.text()).toContain("You have finished today's cards!");

  // Every word of every deck is learned: no button, and no error, until one is due.
  const all = learned(DECKS);
  localStorage.setItem(KEY, JSON.stringify({ ...base, cards: all }));
  tab = await reload("/en/b1");
  const total = Object.keys(all).length;
  expect(tab.box().button).toBeUndefined();
  await tab.goTo("/en/b1/mixed");
  expect(tab.text()).toContain(`${total} / ${total} words`);
  expect(tab.main().querySelector("button")).toBeNull();
  await tab.goTo("/en/progress");
  expect(tab.text()).toContain(`Words${total} / ${total}`);
  vi.setSystemTime(new Date("2027-01-20T10:00"));
  tab = await reload("/en/b1");
  expect(tab.box()).toEqual({ status: `${total} to repeat`, button: "Start", hasMaxDue: true });
});
