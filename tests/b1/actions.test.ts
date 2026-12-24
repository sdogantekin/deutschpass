import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { Card, Rating } from "../../src/b1/card";
import { EXTRA_NEW_CARDS, newCardsLeft } from "../../src/b1/daily";
import { selectCards, todayBar } from "../../src/b1/selection";
import { localDay } from "../../src/lib/day";
import {
  emptyProgress,
  parseProgress,
  type Progress,
} from "../../src/progress/progress";
import { createDeck } from "../fixtures/cards";
import { fullProgress } from "../fixtures/progress";
import progressV2 from "../fixtures/progress-v2.json";
import progressV3 from "../fixtures/progress-v3.json";
import { seededRandom } from "../fixtures/random";

const KEY = "deutschpass.progress";

const alltag = createDeck("alltag", 1).cards;
const wohnen = createDeck("wohnen", 2).cards;

let actions: typeof import("../../src/b1/actions");
let session: typeof import("../../src/b1/card-session");
let app: typeof import("../../src/progress");

beforeEach(async () => {
  vi.stubEnv("TZ", "Europe/Berlin");
  vi.useFakeTimers({ toFake: ["Date"] });
  setTime("2026-12-23T12:00");
  await load(emptyProgress());
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

/** Local time in Berlin. */
function setTime(time: string): void {
  vi.setSystemTime(new Date(time));
}

/** New copies of the modules are like a new page load. */
async function load(progress: Progress): Promise<void> {
  localStorage.setItem(KEY, JSON.stringify(progress));
  vi.resetModules();
  app = await import("../../src/progress");
  actions = await import("../../src/b1/actions");
  session = await import("../../src/b1/card-session");
}

function snapshot() {
  const { result, unmount } = renderHook(() => app.useProgress());
  unmount();
  return result.current!;
}

/** What is stored. Fails if the app could not read it again. */
function saved(): Progress {
  const parsed = parseProgress(localStorage.getItem(KEY)!);
  if (parsed.status !== "ok" || parsed.damaged) throw new Error("damaged");
  return parsed.progress;
}

function expectNoWrite(action: () => void): void {
  const before = snapshot();
  const write = vi.spyOn(Storage.prototype, "setItem");
  action();
  expect(write).not.toHaveBeenCalled();
  expect(snapshot()).toBe(before);
  write.mockRestore();
}

/** With new cards up to the goal, if no other number is asked for. */
function select(cards: Card[], newCount?: number) {
  const today = localDay(Date.now());
  const { cards: saved, cardDay, newCardLimit } = snapshot().progress;
  const count = newCount ?? newCardsLeft(cardDay, newCardLimit, today);
  return selectCards(cards, saved, count, today, seededRandom(1));
}

/** Studies like the session page will (D35). Returns the number of new cards. */
function study(cards: Card[], ratings: Rating[] = [], newCount?: number): number {
  const { due, fresh } = select(cards, newCount);
  const { deckId } = cards[0];
  session.startCardSession(deckId, [...due, ...fresh]);
  for (let turn = 0; ; turn++) {
    const { result, unmount } = renderHook(() =>
      session.useCardSession(deckId),
    );
    unmount();
    const running = result.current!;
    const cardId = running.cardIds[running.position];
    if (cardId === undefined) return fresh.length;
    const rating = ratings[turn] ?? "good";
    session.flipCard();
    actions.rateCard(cardId, session.isRepeat(running) ? "again" : rating);
    session.nextCard(rating);
  }
}

test("a rating saves the card and the day in one write, and nothing else", async () => {
  await load(fullProgress());
  const write = vi.spyOn(Storage.prototype, "setItem");
  actions.rateCard("alltag-001", "good");
  expect(write).toHaveBeenCalledOnce();
  expect(saved()).toEqual({
    ...fullProgress(),
    cards: {
      ...fullProgress().cards,
      "alltag-001": { box: 2, due: "2026-12-26" },
    },
    cardDay: { day: "2026-12-23", newCards: 3, streak: 3 },
    cardsByDay: { "2026-12-22": 14, "2026-12-23": 6 },
  });
});

const today = () => localDay(Date.now());
const bar = (cards: Card[]) => {
  const { done, total } = todayBar(cards, snapshot().progress, today());
  return `${done} / ${total}`;
};

test("each card counts once a day: no repeat and no second tab", async () => {
  await load({
    ...emptyProgress(),
    cards: { "alltag-020": { box: 3, due: "2026-12-20" } },
  });
  actions.rateCard("alltag-020", "again"); // due
  actions.rateCard("alltag-001", "again"); // new
  expect(saved().cardsByDay).toEqual({ "2026-12-23": 2 });
  actions.rateCard("alltag-001", "again"); // repeats
  actions.rateCard("alltag-020", "again");
  actions.rateCard("alltag-001", "good"); // another tab
  expect(saved().cardsByDay).toEqual({ "2026-12-23": 2 });

  // They are due again tomorrow, so they count for that day too.
  setTime("2026-12-24T00:00");
  actions.rateCard("alltag-001", "again");
  actions.rateCard("alltag-001", "again");
  actions.rateCard("alltag-020", "easy");
  expect(saved().cardsByDay).toEqual({ "2026-12-23": 2, "2026-12-24": 2 });
});

test("the bar of today never goes back, whatever the ratings are", async () => {
  await load({
    ...emptyProgress(),
    newCardLimit: 5,
    cards: Object.fromEntries(
      alltag.slice(0, 4).map(({ id }) => [id, { box: 2, due: "2026-12-20" }]),
    ),
  });
  const ratings = ["again", "hard", "good", "easy"] as const;
  expect(bar(alltag)).toBe("0 / 9");
  alltag.slice(0, 9).forEach(({ id }, index) => {
    actions.rateCard(id, ratings[index % 4]);
    expect(bar(alltag)).toBe(`${index + 1} / 9`);
    actions.rateCard(id, "again");
    expect(bar(alltag)).toBe(`${index + 1} / 9`);
  });
  // Beyond the goal, up to the last card.
  alltag.slice(9).forEach(({ id }, index) => {
    actions.rateCard(id, ratings[index % 4]);
    expect(bar(alltag)).toBe(`${index + 10} / ${index + 10}`);
  });

  // The user can lower it with a higher goal, and a lower one changes nothing.
  const all = [...alltag, ...wohnen];
  expect(bar(all)).toBe("30 / 30");
  actions.chooseNewCardGoal(30);
  expect(bar(all)).toBe("30 / 34");
  actions.chooseNewCardGoal(5);
  expect(bar(all)).toBe("30 / 30");

  setTime("2026-12-24T00:00");
  // 9 repeats and 11 other cards rated again or hard, and 5 new ones.
  expect(bar(all)).toBe("0 / 25");
});

test("cards rated before the update are missing in the bar, not made up", async () => {
  localStorage.setItem(KEY, JSON.stringify(progressV2)); // 10 of 10 new cards
  vi.resetModules();
  app = await import("../../src/progress");
  actions = await import("../../src/b1/actions");
  setTime("2026-12-23T20:00");
  expect(bar(alltag)).toBe("0 / 0");
  actions.rateCard("invented-001", "good");
  expect(saved().cardsByDay).toEqual({ "2026-12-23": 1 });
  expect(saved().cardDay).toMatchObject({ newCards: 11 });
  expect(bar(alltag)).toBe("1 / 1");
});

test("a rating returns the progress after it, also if it changed nothing", () => {
  expect(actions.rateCard("alltag-001", "good")).toEqual(saved());
  expect(actions.rateCard("alltag-001", "easy")).toEqual(saved());
});

test("a due card moves on from its box and is not a new card", async () => {
  await load({
    ...emptyProgress(),
    cards: { "alltag-001": { box: 3, due: "2026-12-20" } },
  });
  actions.rateCard("alltag-001", "good");
  expect(saved().cards["alltag-001"]).toEqual({ box: 4, due: "2027-01-06" });
  expect(saved().cardDay).toEqual({
    day: "2026-12-23",
    newCards: 0,
    streak: 1,
  });
});

test.each(["hard", "good", "easy"] as const)(
  "rating a card %s that is no longer due changes nothing",
  (rating) => {
    actions.rateCard("alltag-001", "good");
    expectNoWrite(() => actions.rateCard("alltag-001", rating));
  },
);

test("a card that another tab has just rated is not moved up twice", () => {
  snapshot();
  const otherTab: Progress = {
    ...emptyProgress(),
    cards: { "alltag-001": { box: 2, due: "2026-12-26" } },
    cardDay: { day: "2026-12-23", newCards: 1, streak: 1 },
  };
  localStorage.setItem(KEY, JSON.stringify(otherTab)); // before its event arrives
  actions.rateCard("alltag-001", "good");
  expect(saved()).toEqual(otherTab);
});

test("Again counts for a card that is not due, but not as a new card", () => {
  actions.rateCard("alltag-001", "easy");
  actions.rateCard("alltag-001", "again");
  expect(saved().cards["alltag-001"]).toEqual({ box: 1, due: "2026-12-24" });
  expect(saved().cardDay?.newCards).toBe(1);
});

test("a repeat after Again stays due tomorrow, whatever its rating", () => {
  study(alltag.slice(0, 2), ["again", "good", "again", "easy"]);
  expect(saved().cards).toEqual({
    "alltag-001": { box: 1, due: "2026-12-24" },
    "alltag-002": { box: 2, due: "2026-12-26" },
  });
  expect(saved().cardDay?.newCards).toBe(2);
});

test("the daily goal counts over several sessions, decks, and a reload", async () => {
  expect(study(alltag.slice(0, 4))).toBe(4);
  expect(study(wohnen.slice(0, 3))).toBe(3);
  await load(saved());
  expect(study(alltag)).toBe(3);
  expect(select(wohnen)).toEqual({ due: [], fresh: [] });

  actions.chooseNewCardGoal(20);
  expect(study(wohnen)).toBe(10);
  actions.chooseNewCardGoal(5);
  expect(select(wohnen).fresh).toEqual([]);

  setTime("2026-12-24T00:00");
  expect(study(wohnen)).toBe(5);
  expect(study(alltag)).toBe(0);
});

test("extra cards after the goal count for the day, and the next day starts again", () => {
  expect(study(alltag)).toBe(10);
  expect(study(wohnen, [], EXTRA_NEW_CARDS)).toBe(10);
  expect(study(alltag, [], EXTRA_NEW_CARDS)).toBe(10);
  expect(study(alltag, [], EXTRA_NEW_CARDS)).toBe(10);
  expect(study(alltag, [], EXTRA_NEW_CARDS)).toBe(0); // all 30 are started
  expect(saved().cardDay).toEqual({ day: "2026-12-23", newCards: 40, streak: 1 });
  expect(select(wohnen).fresh).toEqual([]);

  setTime("2026-12-24T00:00");
  expect(study(wohnen)).toBe(10);
  expect(saved().cardDay).toEqual({ day: "2026-12-24", newCards: 10, streak: 2 });
});

test("at midnight, a rating counts for the new day", () => {
  setTime("2026-12-23T23:59:59");
  actions.rateCard("alltag-001", "good");
  setTime("2026-12-24T00:00");
  actions.rateCard("alltag-002", "good");
  expect(saved()).toMatchObject({
    cards: {
      "alltag-001": { due: "2026-12-26" },
      "alltag-002": { due: "2026-12-27" },
    },
    cardDay: { day: "2026-12-24", newCards: 1, streak: 2 },
  });
});

test("a repeat after midnight is due the day after the new day", () => {
  setTime("2026-12-23T23:59:59");
  actions.rateCard("alltag-001", "again");
  setTime("2026-12-24T00:00");
  actions.rateCard("alltag-001", "again");
  expect(saved().cards["alltag-001"]).toEqual({ box: 1, due: "2026-12-25" });
  expect(saved().cardDay).toEqual({
    day: "2026-12-24",
    newCards: 0,
    streak: 2,
  });
});

test.each([
  // The night has 23 hours in March and 25 in October.
  ["2026-03-28", "2026-03-29", "2026-03-30"],
  ["2026-10-24", "2026-10-25", "2026-10-26"],
])("the time change after %s moves no day", (first, second, third) => {
  setTime(`${first}T23:59`);
  actions.rateCard("alltag-001", "hard");
  setTime(`${second}T00:00`);
  expect(select(alltag).due).toEqual(["alltag-001"]);
  actions.rateCard("alltag-001", "hard");
  setTime(`${second}T23:59`);
  expect(select(alltag).due).toEqual([]);
  setTime(`${third}T00:00`);
  expect(select(alltag).due).toEqual(["alltag-001"]);
  actions.rateCard("alltag-001", "hard");
  expect(saved().cardDay).toEqual({ day: third, newCards: 0, streak: 3 });
});

test("with the clock set back, the streak and the due dates stay", () => {
  actions.rateCard("alltag-001", "again");
  setTime("2026-12-22T12:00");
  expect(select(alltag).due).toEqual([]);
  expect(select(alltag).fresh).toHaveLength(10);
  actions.rateCard("alltag-002", "good");
  expect(saved()).toMatchObject({
    cards: {
      "alltag-001": { due: "2026-12-24" },
      "alltag-002": { due: "2026-12-25" },
    },
    cardDay: { day: "2026-12-22", newCards: 1, streak: 1 },
  });
});

test("the streak starts again after a day without cards", () => {
  actions.rateCard("alltag-001", "good");
  setTime("2026-12-24T12:00");
  actions.rateCard("alltag-002", "good");
  expect(saved().cardDay?.streak).toBe(2);
  setTime("2026-12-26T12:00");
  actions.rateCard("alltag-003", "good");
  expect(saved().cardDay?.streak).toBe(1);
});

test("the goal is saved, and choosing it again changes nothing", async () => {
  await load(fullProgress());
  actions.chooseNewCardGoal(30);
  expect(saved()).toEqual({ ...fullProgress(), newCardLimit: 30 });
  expectNoWrite(() => actions.chooseNewCardGoal(30));
});

test("with full storage, ratings and the goal still count in memory", () => {
  snapshot();
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("full", "QuotaExceededError");
  });
  expect(study(alltag)).toBe(10);
  expect(snapshot().status).toBe("unsaved");
  expect(Object.keys(snapshot().progress.cards)).toHaveLength(10);
  expect(select(wohnen).fresh).toEqual([]);
  const before = snapshot().progress;
  actions.rateCard("alltag-001", "easy");
  expect(snapshot().progress).toBe(before);
  expect(saved()).toEqual(emptyProgress());
});

test("a tip that is done keeps its first day, and nothing else changes", async () => {
  await load(progressV3 as unknown as Progress);
  setTime("2026-12-28T23:59");
  actions.completeTip("eins");
  expect(saved()).toEqual({ ...progressV3, version: 4, tips: { eins: "2026-12-28" } });

  setTime("2026-12-29T00:01");
  actions.completeTip("eins");
  actions.completeTip("zwei");
  expect(saved().tips).toEqual({ eins: "2026-12-28", zwei: "2026-12-29" });
});
