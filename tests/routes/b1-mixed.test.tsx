import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { DeckFile } from "../../src/b1/card";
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
vi.mock("../../src/content-facts", async (original) => {
  const facts = await original<typeof import("../../src/content-facts")>();
  return {
    ...facts,
    FACTS: { ...facts.FACTS, decks },
    get CARD_IDS() {
      return decks.flatMap(({ cards }) => cards);
    },
  };
});

const KEY = "deutschpass.progress";
const TODAY = "2026-03-10";
const LIST = "/en/b1";
const MIXED = "/en/b1/mixed";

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
    deck("eins", 1, 3, "Ekmek", "Bread"),
    deck("zwei", 2, 2, "Süt", "Milk"),
  );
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
async function open(url: string, slow?: { file: string; until: Promise<null> }) {
  cleanup();
  vi.resetModules();
  ({ track } = await import("../../src/analytics"));
  vi.mocked(track).mockClear();
  const { openApp } = await import("../app");
  return openApp(url, slow);
}

const save = (progress: Partial<Progress>) =>
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
const saved = (): Progress => JSON.parse(localStorage.getItem(KEY)!);
const heading = () => screen.getAllByRole("heading", { level: 2 })[0];
const wait = (ms = 1000) => vi.setSystemTime(Date.now() + ms);
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const press = async (name: string | RegExp) => {
  wait();
  await user.click(button(name));
};
/** The button of a start screen that is not done for today. Its texts have their own test. */
const START = /^(Start with|Study|İlk|Bugünkü|\d+ yeni kelime çalış)/;
const events = () => vi.mocked(track).mock.calls;
const STARTED = "flashcard_session_started";
const otherTabSaves = (progress: Partial<Progress>) =>
  act(() => {
    save(progress);
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });
const goToTime = (time: string) => {
  vi.setSystemTime(new Date(time));
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
};
/** The texts of the box, without the heading. */
const box = () =>
  [...heading().parentElement!.querySelectorAll("p, button")].map(
    ({ textContent }) => textContent,
  );
const later = (...ids: string[]): Progress["cards"] =>
  Object.fromEntries(ids.map((id) => [id, { box: 2, due: "2026-03-13" }]));
const ALL = ["eins-001", "eins-002", "eins-003", "zwei-001", "zwei-002"];
const GOAL_REACHED = { day: TODAY, newCards: 10, streak: 1 };

test.each([
  ["/tr/b1", "Karışık deste", ["Bugün: 4 kart", "3 yeni kelime, 1 tekrar", "Başla"], "Kelime desteleri"],
  ["/en/b1", "Mixed deck", ["Today: 4 cards", "3 new words, 1 to repeat", "Start"], "Word decks"],
])("%s starts with the cards of today from all decks", async (url, title, texts, choose) => {
  save({ cards: { ...later("eins-001"), "zwei-001": { box: 1, due: TODAY } } });
  await open(url);
  expect(heading().textContent).toBe(title);
  expect(box()).toEqual(texts);
  expect(
    screen.getAllByRole("heading", { level: 2 }).map((h2) => h2.textContent),
  ).toEqual([title, ...(url === "/tr/b1" ? ["Mini dersler", "Okuma ve dinleme", "Kelime oyunu"] : ["Mini lessons", "Reading and listening", "Word game"]), choose]);
  expect(track).not.toHaveBeenCalled();
});

const done = (cards: number) => ({ cardsByDay: { [TODAY]: cards } });

test.each<[string, Partial<Progress>, string[], number | null]>([
  ["first visit", {}, ["Today: 5 new words", "Start"], null],
  [
    "one new card left",
    { cards: later(...ALL.slice(1)) },
    ["Today: 1 new word", "Start"],
    null,
  ],
  [
    "new and due cards, none done",
    { cards: { ...later("eins-001"), "zwei-001": { box: 1, due: TODAY } } },
    ["Today: 4 cards", "3 new words, 1 to repeat", "Start"],
    null,
  ],
  [
    "some done",
    {
      cards: { ...later("eins-001"), "zwei-001": { box: 1, due: TODAY } },
      cardDay: { day: TODAY, newCards: 8, streak: 1 },
      ...done(3),
    },
    ["Today: 3 / 6 cards", "Left: 2 new words, 1 to repeat", "Continue"],
    50,
  ],
  [
    "only due cards",
    { cards: { "eins-001": { box: 1, due: TODAY } }, cardDay: GOAL_REACHED, ...done(10) },
    ["Today: 10 / 11 cards", "Left: 1 to repeat", "Continue"],
    (10 / 11) * 100,
  ],
  [
    "goal reached",
    { cards: later("eins-001"), cardDay: GOAL_REACHED, ...done(12) },
    [
      "Today: 12 / 12 cards",
      "You have finished today's cards!",
      "Study 4 more new words",
    ],
    100,
  ],
  [
    "goal reached before the days were counted",
    { cards: later("eins-001"), cardDay: GOAL_REACHED },
    ["You have finished today's cards!", "Study 4 more new words"],
    null,
  ],
  [
    "all cards started, all done",
    { cards: later(...ALL), ...done(7) },
    ["Today: 7 / 7 cards", "You have finished today's cards!"],
    100,
  ],
  [
    "all cards started, nothing due",
    { cards: later(...ALL) },
    ["You have no cards to repeat today."],
    null,
  ],
])("the box, %s", async (_, progress, texts, percent) => {
  save(progress);
  await open(LIST);
  expect(box()).toEqual(texts);
  const bar = heading().parentElement!.querySelector<HTMLElement>("[aria-hidden] > [style]");
  if (percent === null) expect(bar).toBeNull();
  else expect(parseFloat(bar!.style.width)).toBeCloseTo(percent);
});

test("in Turkish, only new words of today are one line, with a due card there are two", async () => {
  await open("/tr/b1");
  expect(box()).toEqual(["Bugün: 5 yeni kelime", "Başla"]);
  otherTabSaves({ cards: { "eins-001": { box: 1, due: TODAY } } });
  expect(box()).toEqual(["Bugün: 5 kart", "4 yeni kelime, 1 tekrar", "Başla"]);
});

test("the bar moves on with each card, also beyond the goal", async () => {
  decks[0] = deck("eins", 1, 20, "Ekmek", "Bread");
  save({
    cards: { "zwei-001": { box: 1, due: TODAY } },
    cardDay: { day: TODAY, newCards: 5, streak: 1 },
  });
  const router = await open(LIST);
  const todayAfter = async (keys: string) => {
    if (keys) {
      await act(() => router.navigate(MIXED));
      await user.keyboard(keys);
      await act(() => router.navigate(LIST));
    }
    return box()[0];
  };
  expect(await todayAfter("")).toBe("Today: 6 cards");
  await press("Start");
  expect(await todayAfter(" 1")).toBe("Today: 1 / 6 cards");
  expect(await todayAfter(" 2 2 2 2 2")).toBe("Today: 6 / 6 cards");
  expect(box().slice(1)).toEqual(["You have finished today's cards!", "Continue"]);
  expect(await todayAfter(" 2")).toBe("Today: 6 / 6 cards"); // the first card again
  await press("Study 10 more new words");
  expect(await todayAfter(" 2 2")).toBe("Today: 8 / 8 cards");
  expect(box().slice(1)).toEqual(["You have finished today's cards!", "Continue"]);
});

test("a double click on the link to this page does not start a session", async () => {
  await open(LIST);
  wait();
  fireEvent.click(button("Start"), { detail: 2 });
  await act(async () => {});
  expect(track).not.toHaveBeenCalled();
});

test("one press starts the session, and the events name the deck of each card", async () => {
  save({ cards: { "zwei-001": { box: 1, due: TODAY } } });
  const router = await open(LIST);
  await press("Start");
  expect(router.state.location.pathname).toBe(MIXED);
  expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
  expect(events()).toEqual([
    [STARTED, { deck_id: "mixed", due_count: 1, new_count: 4, beyond_goal: false }],
  ]);

  // The due card first, then the deck with fewer started cards.
  const order = ["zwei-001", "eins-001", "zwei-002", "eins-002", "eins-003"];
  for (const id of order) {
    const title = id.startsWith("eins") ? "Bread" : "Milk";
    expect(heading().textContent).toMatch(new RegExp(`^Noun ${title} das Wort ${id}`));
    const sent = events().length;
    await user.keyboard(" 2");
    expect(events()[sent]).toEqual([
      "flashcard_rated",
      { deck_id: id.slice(0, 4), rating: "good", is_new: id !== "zwei-001" },
    ]);
  }
  expect(events().at(-1)).toEqual([
    "flashcard_session_completed",
    { deck_id: "mixed", cards_reviewed: 5, duration_sec: expect.any(Number), next_step: "tomorrow" },
  ]);
  expect(Object.keys(saved().cards).sort()).toEqual([...ALL].sort());
  expect(saved().cardDay!.newCards).toBe(4);

  expect(heading().textContent).toBe("Session finished");
  expect(screen.getByText("Mixed deck: 5 cards")).toBeDefined();
  expect(screen.getByText("5 / 5 words")).toBeDefined();
  wait();
  await user.click(screen.getByRole("link", { name: "See all decks" }));
  expect(router.state.location.pathname).toBe(LIST);
  expect(box()).toEqual(["Today: 5 / 5 cards", "You have finished today's cards!"]);
});

test("the box offers extra cards after the goal, also after a finished session", async () => {
  decks[0] = deck("eins", 1, 20, "Ekmek", "Bread");
  save({ cardDay: GOAL_REACHED });
  const router = await open(LIST);
  for (const count of [10, 10, 2]) {
    const sent = events().length;
    await press(`Study ${count} more new words`);
    expect(events().slice(sent)).toEqual([
      [STARTED, { deck_id: "mixed", due_count: 0, new_count: count, beyond_goal: true }],
    ]);
    expect(screen.getByText(`Cards finished: 0 of ${count}.`)).toBeDefined();
    await user.keyboard(" 2".repeat(count));
    expect(heading().textContent).toBe("Session finished");
    await act(() => router.navigate(LIST));
  }
  expect(saved().cardDay!.newCards).toBe(32);
});

test("/b1/mixed never starts by itself, and has the same start as a deck", async () => {
  save({ cards: { "zwei-001": { box: 1, due: TODAY } } });
  await open(MIXED);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Mixed deck");
  for (const text of ["Words from all topics, mixed.", "1 / 5 words", "You have started 1 of 5 words."]) {
    expect(screen.getByText(text)).toBeDefined();
  }
  expect(track).not.toHaveBeenCalled();
  await press("Study today's 5 cards");
  expect(events()).toEqual([
    [STARTED, { deck_id: "mixed", due_count: 1, new_count: 4, beyond_goal: false }],
  ]);
  expect(document.activeElement).toBe(heading());
});

test("a start on /b1/mixed also takes its new cards from different decks", async () => {
  await open(MIXED);
  expect(screen.getByRole("main").textContent).not.toMatch(/\d+ \/ \d+/);
  expect(screen.queryByText(/^5 words/)).toBeNull();
  await press("Start with the first 5 words");
  for (const id of ["eins-001", "zwei-001", "eins-002"]) {
    expect(heading().textContent).toContain(id);
    await user.keyboard(" 2");
  }
});

test("a press on the button stays on the list if no cards are left by then", async () => {
  vi.doMock("../../src/b1/selection", async (original) => ({
    ...(await original<object>()),
    selectCards: () => ({ due: [], fresh: [] }),
  }));
  const router = await open(LIST);
  await press("Start");
  expect(router.state.location.pathname).toBe(LIST);
  expect(track).not.toHaveBeenCalled();
});

function slowPage(file: string) {
  let finish!: () => void;
  const until = new Promise<null>((resolve) => (finish = () => resolve(null)));
  return { slow: { file, until }, finish: () => act(async () => finish()) };
}
/** The texts of the box and of every deck. */
const texts = () => [
  box(),
  ...[...document.querySelectorAll("li:has(h3)")].map((item) =>
    [...item.querySelectorAll("a, p")].map(({ textContent }) => textContent),
  ),
];

test("on a slow connection, only the tapped deck shows that it loads", async () => {
  const { slow, finish } = slowPage("routes/b1-deck.tsx");
  save({ cards: { "zwei-001": { box: 1, due: TODAY } } });
  const router = await open(LIST, slow);
  const before = texts();
  expect(before[2]).toEqual(["Milk", "Words practiced: 1 / 2", "1 to repeat"]);
  await user.click(screen.getByRole("link", { name: "Milk" }));
  expect(router.state.location.pathname).toBe(LIST);
  expect(texts()).toEqual([before[0], before[1], ["Milk Loading…", "Loading…", "1 to repeat"]]);
  const link = screen.getByRole("link", { name: "Milk Loading…" }); // heard once
  expect(document.activeElement).toBe(link);
  expect(link.closest("li")!.querySelector("p")!.getAttribute("aria-hidden")).toBe("true");
  await finish();
  expect(router.state.location.pathname).toBe("/en/b1/cards/zwei");
});

test.each<[string, Partial<Progress>, string]>([
  ["first", {}, "Start"],
  ["later", { cards: later("eins-001"), ...done(1) }, "Continue"],
  ["extra", { cardDay: GOAL_REACHED }, "Study 5 more new words"],
])("on a slow connection, the button of the box shows that it loads: %s", async (_, progress, name) => {
  const { slow, finish } = slowPage("routes/b1-mixed.tsx");
  save(progress);
  const router = await open(LIST, slow);
  const before = texts();
  expect(button(name).dataset.other).toBe("Loading…");
  await press(name);
  expect(texts()).toEqual([[...before[0].slice(0, -1), "Loading…"], ...before.slice(1)]);
  expect(button("Loading…").dataset.other).toBe(name); // keeps the size
  await press("Loading…"); // it takes long, so once more
  expect(button("Loading…").dataset.other).toBe(name);
  await finish();
  expect(router.state.location.pathname).toBe(MIXED);
  expect(events().map(([event]) => event)).toEqual([STARTED]);
});

test("/b1/mixed with the goal reached, and with nothing left", async () => {
  save({ cardDay: GOAL_REACHED });
  await open(MIXED);
  expect(screen.getByRole("heading", { name: "You have finished today's cards!" })).toBeDefined();
  expect(button("Study 5 more new words")).toBeDefined();

  otherTabSaves({ cards: later(...ALL), cardDay: GOAL_REACHED });
  expect(heading().textContent).toBe("Done for today");
  expect(screen.getByText(/^You have started all cards\./)).toBeDefined();
  expect(screen.queryByText(/in this deck/)).toBeNull();
  expect(within(screen.getByRole("main")).queryByRole("button")).toBeNull();
});

test("a running session goes on from the box, without a new event", async () => {
  const router = await open(LIST);
  await press("Start");
  await user.keyboard(" 2 ");
  await act(() => router.navigate(LIST));
  expect(box()).toEqual([
    "Today: 1 / 5 cards",
    "Left: 4 new words",
    "Continue",
  ]);
  const sent = events().length;
  await press("Continue");
  expect(events()).toHaveLength(sent);
  expect(heading().textContent).toContain("zwei-001");
  expect(screen.getByRole("heading", { level: 3 })).toBeDefined(); // still flipped
});

test("a deck session replaces the mixed one, and the other way round", async () => {
  const router = await open(LIST);
  await press("Start");
  await act(() => router.navigate("/en/b1/cards/zwei"));
  expect(button("Start with the first 2 words")).toBeDefined();
  await press(START);
  expect(heading().textContent).toMatch(/^Noun das Wort zwei-001/); // no deck title

  await act(() => router.navigate(LIST));
  expect(button("Start")).toBeDefined();
  await press("Start");
  await act(() => router.navigate("/en/b1/cards/zwei"));
  expect(button("Start with the first 2 words")).toBeDefined();
  expect(events().map(([, properties]) => (properties as { deck_id: string }).deck_id)).toEqual([
    "mixed", "zwei", "mixed",
  ]);
});

test("a reload ends the session, but the ratings are saved", async () => {
  await open(LIST);
  await press("Start");
  await user.keyboard(" 2 2");
  await open(MIXED);
  expect(button("Study 3 new words")).toBeDefined();
  expect(Object.keys(saved().cards)).toEqual(["eins-001", "zwei-001"]);
  expect(track).not.toHaveBeenCalled();
});

test("a language switch keeps the session and changes the deck title", async () => {
  const router = await open(LIST);
  await press("Start");
  await user.keyboard(" 2 ");
  wait();
  await user.click(screen.getByRole("link", { name: "TR Türkçe" }));
  expect(router.state.location.pathname).toBe("/tr/b1/mixed");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Karışık deste");
  expect(screen.getByText("Tamamlanan kart: 1 / 5.")).toBeDefined();
  expect(heading().textContent).toMatch(/^İsim Süt das Wort zwei-001/);
  expect(screen.getByRole("heading", { level: 3 })).toBeDefined();
});

test("the cards stay after midnight, and each rating counts for its day", async () => {
  await open(LIST);
  await press("Start");
  await user.keyboard(" 2");
  goToTime("2026-03-11T00:01");
  expect(screen.getByText("Cards finished: 1 of 5.")).toBeDefined();
  await user.keyboard(" 2");
  expect(saved().cards).toEqual({
    "eins-001": { box: 3, due: "2026-03-17" },
    "zwei-001": { box: 3, due: "2026-03-18" },
  });
  expect(saved().cardDay).toEqual({ day: "2026-03-11", newCards: 1, streak: 2 });
});

test("a card that another tab has rated counts once", async () => {
  await open(LIST);
  await press("Start");
  otherTabSaves({
    cards: later("eins-001"),
    cardDay: { day: TODAY, newCards: 1, streak: 1 },
  });
  expect(heading().textContent).toContain("eins-001");
  await user.keyboard(" 2");
  expect(saved().cards).toEqual(later("eins-001"));
  expect(saved().cardDay!.newCards).toBe(1);
});

test("when another tab takes the last cards, the button goes away", async () => {
  await open(LIST);
  expect(button("Start")).toBeDefined();
  otherTabSaves({ cards: later(...ALL) });
  expect(box()).toEqual(["You have no cards to repeat today."]);
});

test("more than 40 due cards: the real number, a note, and a session of 40", async () => {
  decks[0] = deck("eins", 1, 45, "Ekmek", "Bread");
  save({
    cards: Object.fromEntries(
      decks[0].cards.map(({ id }) => [id, { box: 1, due: TODAY }]),
    ),
  });
  const note = "Up to 40 repeats at a time.";
  const router = await open(LIST);
  expect(box().slice(0, 3)).toEqual(["Today: 47 cards", "2 new words, 45 to repeat", note]);
  await act(() => router.navigate(MIXED));
  expect(screen.queryByText(note)).toBeNull(); // the button says enough
  await press("Study 42 cards");
  expect(events()).toEqual([
    [STARTED, { deck_id: "mixed", due_count: 40, new_count: 2, beyond_goal: false }],
  ]);
  expect(screen.getByText("Cards finished: 0 of 42.")).toBeDefined();

  save({
    cards: Object.fromEntries(
      decks[0].cards.slice(0, 40).map(({ id }) => [id, { box: 1, due: TODAY }]),
    ),
  });
  await open(LIST);
  expect(screen.queryByText(note)).toBeNull();
});

test.each([1, 2])("a double tap on the button (detail %i) only starts the session", async (detail) => {
  await open(LIST);
  wait();
  fireEvent.click(button("Start"), { detail: 1 });
  const flip = await screen.findByRole("button", { name: "Show answer" });
  wait(150);
  fireEvent.click(flip, { detail });
  expect(screen.queryByRole("heading", { level: 3 })).toBeNull();
  expect(events()).toHaveLength(1);
  wait(400);
  fireEvent.click(flip, { detail: 1 });
  expect(screen.getByRole("heading", { level: 3 })).toBeDefined();
});

test.each([
  ["b1", LIST, ["Mixed deck", "Today: … cards", "Start"]],
  ["b1-mixed", MIXED, ["Mixed deck", "Words from all topics, mixed."]],
])("the prerendered page %s has texts, but nothing from storage", async (file, url, texts) => {
  save({ cards: { "eins-001": { box: 1, due: TODAY } } });
  const read = vi.spyOn(Storage.prototype, "getItem");
  vi.resetModules();
  const { default: Page } = (await import(`../../src/routes/${file}.tsx`)) as {
    default: () => React.ReactNode;
  };
  const page = document.createElement("div");
  page.innerHTML = renderToString(
    <RouterProvider
      router={createMemoryRouter([{ path: url, Component: Page }], {
        initialEntries: [url],
      })}
    />,
  );
  expect(read).not.toHaveBeenCalledWith(KEY); // the router reads its own key
  for (const text of texts) expect(page.textContent).toContain(text);
  expect([...page.querySelectorAll("button")].every((one) => one.disabled)).toBe(true);
  expect(page.textContent).not.toMatch(/1 to repeat|invented word/);
});

test("an unknown page below /b1/mixed is not found", async () => {
  await open("/en/b1/mixed/eins");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Page not found");
});
