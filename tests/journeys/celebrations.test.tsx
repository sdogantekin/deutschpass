import { act, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import catalog from "../../content/citizenship/questions.json";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import { DECKS, KEY, openTab, reload, saved, type Tab } from "./cards";

// Confetti for the daily goal, a new lesson, and a passed exam, each once (D65).

vi.mock("../../src/analytics");

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-22T12:00") });
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
  window.scrollTo = vi.fn();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const save = (progress: Partial<Progress>) =>
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
const pieces = (tab: Tab) => tab.root.querySelectorAll("[class*=confetti]").length;

/** Not read by screen readers, not again in the other language or after coming back. */
async function expectOnce(tab: Tab, url: string) {
  const piece = tab.root.querySelector("[class*=confetti]")!;
  expect(piece.closest("[aria-hidden=true]")).not.toBeNull();
  await tab.goTo(url.replace("/en", "/tr"));
  // The same element, so its animation does not start again.
  expect(tab.root.querySelector("[class*=confetti]")).toBe(piece);
  await tab.goTo("/en");
  await tab.goTo(url);
  expect(pieces(tab)).toBe(0);
}

test("the daily goal: only in the first report after it is reached", async () => {
  const url = `/en/b1/cards/${DECKS[0].id}`;
  save({ cardDay: { day: "2026-12-22", newCards: 9, streak: 1 } });
  const tab = await openTab(url);
  tab.press(/^Start with/);
  expect(pieces(tab)).toBe(0);
  tab.rate("good");
  expect(tab.text()).toContain("Session finished");
  await expectOnce(tab, url);

  // Extra cards on the same day, when the goal is already reached.
  await tab.goTo("/en/b1");
  tab.press(/more new words$/);
  await act(async () => {});
  while (tab.main().querySelector("article")) tab.rate("good");
  expect(tab.text()).toContain("Session finished");
  expect(pieces(tab)).toBe(0);
});

test("the tenth new word, not the ninth or the eleventh, in three decks", async () => {
  // Only 9, 1, and 1 words are new. The others are due another day.
  const [first, second, third, ...others] = DECKS;
  const known = [
    first.cards.slice(9), second.cards.slice(1), third.cards.slice(1),
    ...others.map(({ cards }) => cards),
  ].flat();
  save({
    cards: Object.fromEntries(known.map(({ id }) => [id, { box: 4, due: "2027-01-20" }])),
    cardDay: { day: "2026-12-21", newCards: 10, streak: 1 },
  });
  const tab = await openTab("/en/b1");
  for (const [{ id }, words, isGoal] of [
    [first, 9, false], [second, 10, true], [third, 11, false],
  ] as const) {
    await tab.goTo(`/en/b1/cards/${id}`);
    tab.click(tab.main().querySelector(".sticky-bar button, button")!);
    await act(async () => {});
    while (tab.main().querySelector("article")) tab.rate("good");
    expect(tab.text()).toContain("Session finished");
    expect(saved().cardDay!.newCards).toBe(words);
    expect(pieces(tab) > 0, `${words} words`).toBe(isGoal);
  }
});

test("with only 4 new words left, the last of them; later the last word to repeat", async () => {
  const cards = DECKS.flatMap((deck) => deck.cards);
  const last = DECKS[0].cards.slice(-4).map(({ id }) => id);
  save({
    cards: Object.fromEntries(
      cards.filter(({ id }) => !last.includes(id))
        .map(({ id }, index) => [id, { box: 4, due: index === 0 ? "2026-12-22" : "2027-01-20" }]),
    ),
  });
  let tab = await openTab("/en/b1");
  tab.press("Start");
  await act(async () => {});
  tab.rate("good", "good", "good", "good");
  expect(pieces(tab)).toBe(0);
  tab.rate("good");
  expect(saved().cardDay!.newCards).toBe(4);
  await expectOnce(tab, "/en/b1/mixed");

  // A week later, there are only these 4 to repeat. Opening the page is no reason.
  vi.setSystemTime(new Date("2026-12-29T12:00"));
  tab = await reload("/en/b1");
  expect(pieces(tab)).toBe(0);
  tab.press("Start");
  await act(async () => {});
  tab.rate("good", "good", "good");
  expect(pieces(tab)).toBe(0);
  tab.rate("good");
  expect(pieces(tab)).toBeGreaterThan(0);

  // A day without any cards.
  vi.setSystemTime(new Date("2026-12-30T12:00"));
  tab = await reload("/en/b1");
  expect(tab.box()).toMatchObject({ status: "You have no cards to repeat today.", button: undefined });
  await tab.goTo("/en/b1/mixed");
  expect(pieces(tab)).toBe(0);
});

test("no confetti while cards of today are left", async () => {
  const due = DECKS.flatMap(({ cards }) => cards.slice(0, 5)); // more than 40
  save({
    cards: Object.fromEntries(due.map(({ id }) => [id, { box: 2, due: "2026-12-22" }])),
    cardDay: { day: "2026-12-22", newCards: 10, streak: 1 },
  });
  const tab = await openTab("/en/b1");
  tab.press("Start");
  await act(async () => {});
  while (tab.main().querySelector("article")) tab.rate("good");
  expect(tab.text()).toContain("Session finished");
  expect(pieces(tab)).toBe(0);
});

const exam = (rightAnswers: number): Partial<Progress> => {
  const questions = [
    ...catalog.filter(({ state }) => !state).slice(0, 30),
    ...catalog.filter(({ state }) => state === "be").slice(0, 3),
  ];
  return {
    state: "be",
    exam: {
      startedAt: Date.now() - 61 * 60_000, // the time is over
      state: "be",
      questionIds: questions.map(({ id }) => id),
      answers: questions.map(({ correctIndex }, index) =>
        index < rightAnswers ? correctIndex : null,
      ),
      flagged: [],
      position: 0,
    },
  };
};

test.each([
  [17, true],
  [16, false],
])("an exam with %i right answers: %s", async (score, isPassed) => {
  save(exam(score));
  const tab = await openTab("/en/test/results");
  await screen.findByText(new RegExp(`^${score} (of|/) 33`));
  if (isPassed) await expectOnce(tab, "/en/test/results");
  expect(pieces(tab)).toBe(0);
  expect(pieces(await reload("/en/test/results"))).toBe(0);
});
