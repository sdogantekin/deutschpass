import { act } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen } from "expo-router/testing-library";
import { AccessibilityInfo } from "react-native";
import type { Card } from "../../src/b1/card";
import { closeOldSession, startCardSession } from "../../src/b1/card-session";
import { ALL_CARDS, DECKS } from "../../src/b1/decks";
import { setLanguage } from "../../src/i18n";
import { addDays, localDay } from "../../src/lib/day";
import { updateProgress, type Progress } from "../../src/progress";
import { emptyProgress } from "../../src/progress/progress";
import { createFakeStorage } from "./fake-storage";
import { button, doubleTap, press, textsOf, wait } from "./taps";

const mockStorage = createFakeStorage();
// A getter, because the imports above need it before it is there.
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  get default() {
    return mockStorage;
  },
}));

const KEY = "deutschpass.progress";
const focus = jest.spyOn(AccessibilityInfo, "sendAccessibilityEvent");
const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions");

let app: ReturnType<typeof renderRouter>;

beforeAll(() => jest.useFakeTimers({ doNotFake: ["setImmediate"] }));
afterAll(() => jest.useRealTimers());

/** Opens a screen with this progress on the phone. */
async function open(progress: Partial<Progress> = {}, initialUrl = "/b1") {
  mockStorage.saved.set(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
  updateProgress((current) => current); // reads the storage again
  app = renderRouter("./app", { initialUrl });
  await app;
  // For "firstTap": renderRouter starts this clock again at 0 each time, a phone does not.
  jest.spyOn(performance, "now").mockImplementation(() => Date.now());
  await wait(); // after the last tap of the test before
}

const stored = () => JSON.parse(mockStorage.saved.get(KEY)!) as Progress;
const heading = (name: string | RegExp) => screen.getByRole("heading", { name });

beforeEach(() => {
  startCardSession("none", []); // over, so it closes
  closeOldSession();
  setLanguage("en");
  focus.mockReset();
  announce.mockReset();
});

const today = () => localDay(Date.now());
const deck = DECKS[0];
const wordOf = ({ article, de }: Card) => (article ? `${article} ${de}` : de);
/** The card on the screen, by its German word. Some words are in two decks. */
function shownCards(): Card[] {
  const cards = ALL_CARDS.filter((card) => screen.queryByRole("heading", { name: wordOf(card) }));
  if (cards.length === 0) throw new Error("No card on the screen");
  return cards;
}
/** All cards with this due day. */
const allDue = (due: string, cards = ALL_CARDS) =>
  Object.fromEntries(cards.map(({ id }) => [id, { box: 2 as const, due }]));
const goalReached = () => ({ day: today(), newCards: 10, streak: 1 });

async function rateAll(rating: "Yes" | "No", count: number) {
  for (let number = 0; number < count; number++) {
    await press(button("Show answer"));
    await press(button(rating));
  }
}

describe("the tab German B1", () => {
  test("a new user", async () => {
    await open();
    heading("German B1");
    heading("Mixed deck");
    screen.getByText("Today: 10 new words");
    heading("Mini lessons");
    screen.getByText("Your first mini lesson");
    heading("Word game");
    heading("Word decks");
    button("Start");
    expect(screen.queryByLabelText(/streak/)).toBeNull();
    for (const { title, cards } of DECKS) {
      button(`${title.en}, Words practiced: 0 / ${cards.length}`);
    }
  });

  test("a returning user with words due", async () => {
    const [first, second, third] = deck.cards;
    await open({
      cards: {
        [first.id]: { box: 1, due: today() },
        [second.id]: { box: 1, due: today() },
        [third.id]: { box: 2, due: addDays(today(), 3) },
      },
      cardsByDay: { [today()]: 1, [addDays(today(), -1)]: 2 },
      cardDay: { day: today(), newCards: 1, streak: 2 },
    });
    screen.getByText("2 days in a row");
    screen.getByText("Today: 1 / 12 cards");
    button("Continue");
    button(new RegExp(`^${deck.title.en}, Words practiced: 3 / ${deck.cards.length}, 2 `));
  });

  test("a double tap on a deck opens it once, and back leads to the tab", async () => {
    await open();
    const name = new RegExp(`^${deck.title.en}, `);
    const link = () => screen.getByRole("button", { name, includeHiddenElements: true });
    await doubleTap(link, link);
    expect(app.getPathname()).toBe(`/cards/${deck.id}`);
    await act(() => router.back());
    expect(app.getPathname()).toBe("/b1");
  });
});

describe("cards", () => {
  test("show, rate, and the rating is saved", async () => {
    await open({}, `/cards/${deck.id}`);
    await press(button("Start with the first 10 words"));
    screen.getByText("0 / 10");
    const [card] = shownCards();
    const word = heading(wordOf(card));
    expect(word.props.accessibilityLanguage).toBe("de");
    expect(screen.queryByRole("heading", { name: `Meaning: ${card.en}` })).toBeNull();
    expect(screen.queryByRole("button", { name: "Yes" })).toBeNull();

    focus.mockClear();
    await press(button("Show answer"));
    expect(heading(`Meaning: ${card.en}`).props.accessibilityLanguage).toBe("en");
    screen.getByText(card.exampleEn);
    expect(textsOf(focus.mock.calls)).toEqual([card.en]);

    focus.mockClear();
    await press(button("Yes"));
    expect(stored().cards).toEqual({ [card.id]: { box: 3, due: addDays(today(), 7) } });
    expect(stored().version).toBe(4);
    screen.getByText("1 / 10");
    const [next] = shownCards();
    expect(next.id).not.toBe(card.id);
    expect(textsOf(focus.mock.calls)).toEqual([wordOf(next)]);
  });

  test("a tap on the card turns it too", async () => {
    await open({}, `/cards/${deck.id}`);
    await press(button("Start with the first 10 words"));
    const [card] = shownCards();
    await press(heading(wordOf(card)));
    heading(`Meaning: ${card.en}`);
  });

  test("double taps turn and rate only once", async () => {
    await open({}, `/cards/${deck.id}`);
    await press(button("Start with the first 10 words"));
    await doubleTap(
      () => button("Show answer"),
      () => button("Yes"),
    );
    expect(stored().cards).toEqual({});
    await doubleTap(
      () => button("No"),
      () => button("Show answer"),
    );
    expect(Object.keys(stored().cards)).toHaveLength(1);
    screen.getByText("0 / 10");
    button("Show answer");
    expect(screen.queryByRole("button", { name: "Yes" })).toBeNull();
  });

  test("leaving and coming back goes on with the same card", async () => {
    await open();
    await press(button(new RegExp(`^${deck.title.en}, `)));
    await press(button("Start with the first 10 words"));
    await rateAll("Yes", 1);
    const [card] = shownCards();
    await act(() => router.back());
    expect(app.getPathname()).toBe("/b1");
    await press(button(new RegExp(`^${deck.title.en}, `)));
    expect(shownCards()[0].id).toBe(card.id);
    screen.getByText("1 / 10");
  });

  test("a word with No comes again, then the round, and nobody comes back into it", async () => {
    const due = deck.cards.slice(0, 2);
    await open({ cards: allDue(today(), due), cardDay: goalReached() });
    await press(button(new RegExp(`^${deck.title.en}, `)));
    await press(button("Study today's 2 cards"));
    const [hard] = shownCards();
    await rateAll("No", 1);
    await rateAll("Yes", 1);
    screen.getByLabelText("Cards finished: 1 of 2. You are repeating this card.");
    await rateAll("Yes", 1);
    heading("Session finished");
    screen.getByLabelText("Knew it: 1");
    screen.getByLabelText("Didn't know: 1");
    screen.getByText(wordOf(hard));
    expect(stored().cards[hard.id].box).toBe(1);

    const saved = stored();
    await press(button("Practice the word you didn't know"));
    await rateAll("Yes", 1);
    heading("Practice finished");
    expect(stored()).toEqual(saved);

    await press(button("See all decks"));
    expect(app.getPathname()).toBe("/b1");
    await act(() => router.back());
    expect(app.getPathname()).toBe("/"); // the first tab, as from every other tab
    await act(() => router.navigate("/b1"));
    await press(button(new RegExp(`^${deck.title.en}, `)));
    expect(screen.queryByText("Practice finished")).toBeNull();
    button("Study 10 more new words");
  });

  test("over midnight, a repeat still counts as No, and a practice round saves nothing", async () => {
    await open({ cards: allDue(today(), deck.cards.slice(0, 1)), cardDay: goalReached() });
    await press(button(new RegExp(`^${deck.title.en}, `)));
    await press(button("Study today's card"));
    const [card] = shownCards();
    await rateAll("No", 1);
    jest.setSystemTime(Date.now() + 86_400_000);
    await rateAll("Yes", 1);
    expect(stored().cards[card.id]).toEqual({ box: 1, due: addDays(today(), 1) });

    await press(button("Practice the word you didn't know"));
    jest.setSystemTime(Date.now() + 86_400_000);
    const saved = stored();
    await rateAll("Yes", 1);
    heading("Practice finished");
    expect(stored()).toEqual(saved);
  });

  test("the goal of new words is reached, more are possible", async () => {
    await open({ cardDay: goalReached() }, `/cards/${deck.id}`);
    heading("You have finished today's cards!");
    await press(button("Study 10 more new words"));
    screen.getByText("0 / 10");
  });

  test("nothing is left", async () => {
    await open({ cards: allDue(addDays(today(), 2)) }, `/cards/${deck.id}`);
    heading("Done for today");
    await press(button("See all decks"));
    expect(app.getPathname()).toBe("/b1");
  });

  test("an unknown deck leads to the tab", async () => {
    await open({}, "/cards/nothing");
    expect(app.getPathname()).toBe("/b1");
  });
});

describe("the mixed deck", () => {
  test("starts with one tap, with words of all decks", async () => {
    await open();
    await press(button("Start"));
    expect(app.getPathname()).toBe("/mixed");
    screen.getByText("0 / 10");
    const decks = new Set<string>();
    for (let number = 0; number < 10; number++) {
      decks.add(shownCards()[0].deckId);
      await rateAll("Yes", 1);
    }
    expect(decks.size).toBeGreaterThan(5);
    heading("Session finished");
    screen.getByText("You have finished today's cards!");
    screen.getByTestId("confetti", { includeHiddenElements: true });
    expect(stored().cardDay).toMatchObject({ newCards: 10, streak: 1 });
    await press(button("See all decks"));
    screen.getByText("Today: 10 / 10 cards");
    button("Study 10 more new words");
  });

  test("a running session goes on", async () => {
    await open();
    await press(button("Start"));
    await rateAll("Yes", 1);
    const [card] = shownCards();
    await act(() => router.back());
    await press(button("Continue"));
    expect(shownCards()[0].id).toBe(card.id);
    screen.getByText("1 / 10");
  });

  test("the report of a deck leads to it, and not back into the report", async () => {
    await open({ cards: allDue(today(), deck.cards.slice(0, 1)) });
    await press(button(new RegExp(`^${deck.title.en}, `)));
    await press(button(/^Study today's/));
    while (screen.queryByRole("button", { name: "Show answer" })) await rateAll("Yes", 1);
    // The goal of the deck is the goal of all decks, so only a due card is left.
    await act(() =>
      updateProgress((current) => ({
        ...current,
        cards: { ...current.cards, ...allDue(today(), DECKS[1].cards.slice(0, 1)) },
      })),
    );
    await press(button("Continue with the mixed deck"));
    expect(app.getPathname()).toBe("/mixed");
    screen.getByText("0 / 1");
    await act(() => router.back());
    expect(app.getPathname()).toBe("/b1");
  });

  test("at most 40 due cards at a time", async () => {
    await open({ cards: allDue(today()) });
    screen.getByText("Up to 40 repeats at a time.");
    await press(button("Start"));
    screen.getByText("0 / 40");
  });
});
