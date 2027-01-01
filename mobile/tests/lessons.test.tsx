import { act } from "@testing-library/react-native";
import { setStringAsync } from "expo-clipboard";
import { router } from "expo-router";
import { renderRouter, screen, within } from "expo-router/testing-library";
import { AccessibilityInfo, Dimensions, ScrollView } from "react-native";
import { PICTURES } from "../../src/b1/deck-pictures";
import { ALL_CARDS, DECKS } from "../../src/b1/decks";
import { tilesOf, type Exercise, type Tip } from "../../src/b1/tip";
import { optionsOf, wordsOf, wrongIndex } from "../../src/b1/tip-answer";
import { leaveTipExercises, startTipSession } from "../../src/b1/tip-session";
import { findTip, TIPS } from "../../src/b1/tips";
import { setLanguage } from "../../src/i18n";
import { addDays, localDay } from "../../src/lib/day";
import { updateProgress, type Progress } from "../../src/progress";
import { emptyProgress } from "../../src/progress/progress";
import { columnWidths } from "../src/column-widths";
import { withoutMarks } from "../src/components/text";
import { createFakeStorage } from "./fake-storage";
import { button, doubleTap, press, textsOf, wait } from "./taps";

jest.mock("expo-clipboard", () => ({ setStringAsync: jest.fn() }));
const copy = jest.mocked(setStringAsync);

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
  startTipSession("none", 0); // over, so it closes
  leaveTipExercises();
  setLanguage("en");
  focus.mockReset();
  announce.mockReset();
  copy.mockReset();
});

const inOrderOfLearning = [...TIPS].sort((a, b) => a.order - b.order);
const [first, second] = inOrderOfLearning;
const today = () => localDay(Date.now());


/** The button or buttons to tap for a right or wrong answer. */
function tapsFor(exercise: Exercise, isRight: boolean): (() => ReturnType<typeof button>)[] {
  switch (exercise.kind) {
    case "gap":
    case "reply": {
      const wrong = optionsOf(exercise).find((option) => option !== exercise.answer)!;
      return [() => button(isRight ? exercise.answer : wrong)];
    }
    case "mistake": {
      const words = wordsOf(exercise);
      const index = isRight ? wrongIndex(exercise) : (wrongIndex(exercise) + 1) % words.length;
      return [() => screen.getAllByRole("button", { name: words[index] })[0]];
    }
    case "build": {
      const parts = exercise.right[0].split(" | ").map((part) => part.replace(/[,.!?]+$/, ""));
      const order = isRight ? parts : [...parts].reverse();
      return order.map((part) => () => {
        const pool = within(screen.getByLabelText("Words"));
        return pool.getAllByRole("button", { name: part })[0];
      });
    }
  }
}

async function answer(exercise: Exercise, isRight = true) {
  for (const tap of tapsFor(exercise, isRight)) await press(tap());
  if (exercise.kind === "build") await press(button("Check"));
}

async function answerAll(tip: Tip, isRight = true) {
  for (const [index, exercise] of tip.exercises.entries()) {
    await answer(exercise, isRight);
    screen.getByText(isRight ? "Right!" : "Not quite");
    await press(button(index < tip.exercises.length - 1 ? "Next" : "See the result"));
  }
}

describe("the list", () => {
  test("all lessons, what is done, and a double tap opens one once", async () => {
    await open({ tips: { [first.slug]: "2026-01-02" } });
    screen.getByText(`1 / ${TIPS.length} done`);
    heading(second.title.en); // the next one
    await press(button("All mini lessons"));
    expect(app.getPathname()).toBe("/b1/lessons");
    const rows = screen.getAllByRole("button").map((row) => row.props.accessibilityLabel);
    for (const { slug, title, description } of TIPS) {
      const done = slug === first.slug ? ", Done" : "";
      expect(rows).toContain(`${title.en}${done}, ${withoutMarks(description.en)}`);
    }
    screen.getByTestId(`done-${first.slug}`);

    const row = () =>
      screen.getByRole("button", {
        name: `${second.title.en}, ${withoutMarks(second.description.en)}`,
        includeHiddenElements: true,
      });
    await doubleTap(row, row);
    expect(app.getPathname()).toBe(`/lesson/${second.slug}`);
    await act(() => router.back());
    expect(app.getPathname()).toBe("/b1/lessons");
    await act(() => router.back());
    expect(app.getPathname()).toBe("/b1");
  });
});

describe("a lesson", () => {
  test.each(TIPS.map(({ slug }) => slug))("%s has all its texts in TR and EN", async (slug) => {
    await open({}, `/lesson/${slug}`);
    const tip = findTip(slug)!;
    for (const language of ["en", "tr"] as const) {
      await act(() => setLanguage(language));
      heading(tip.title[language]);
      // Marked words are texts of their own, so the whole screen is one text here.
      const shown = textOf(screen.toJSON());
      const german = [
        ...tip.rules.flatMap(({ examples }) => examples.map(({ de }) => de)),
        ...(tip.phrases ?? []).flatMap(({ items }) => items.map(({ de }) => de)),
        tip.mistake.wrong,
        tip.mistake.right,
      ];
      const cells = tip.rules
        .flatMap(({ table }) => (table ? [table.columns, ...table.rows].flat() : []))
        .map((cell) => (typeof cell === "string" ? cell : cell[language]));
      const texts = [
        tip.trick[language],
        tip.mistake.why[language],
        ...tip.rules.flatMap(({ title, text }) => [title[language], text[language]]),
        ...(tip.phrases ?? []).map(({ title }) => title[language]),
        ...(tip.decks ?? []).map((id) => DECKS.find((deck) => deck.id === id)!.title[language]),
      ];
      for (const text of [...german, ...cells, ...texts]) {
        expect(shown).toContain(withoutMarks(text));
      }
    }
  });

  test("opens a deck of its topic", async () => {
    const tip = TIPS.find(({ decks }) => decks?.length)!;
    await open({}, `/lesson/${tip.slug}`);
    await press(button(DECKS.find(({ id }) => id === tip.decks![0])!.title.en));
    expect(app.getPathname()).toBe(`/cards/${tip.decks![0]}`);
  });

  test.each(["/b1", "/"])("its deck and then all decks, from %s: one start screen, not two", async (tab) => {
    const tip = TIPS.find(({ decks }) => decks?.length)!;
    const due = addDays(today(), 2); // so the deck offers only the way back
    await open({ cards: Object.fromEntries(ALL_CARDS.map(({ id }) => [id, { box: 2, due }])) });
    await press(button("All mini lessons"));
    await act(() => router.navigate(tab as "/"));
    await act(() => router.navigate(`/lesson/${tip.slug}`));
    await press(button(DECKS.find(({ id }) => id === tip.decks![0])!.title.en));
    await press(button("See all decks"));
    expect(app.getPathname()).toBe("/b1");
    await act(() => router.back());
    expect(app.getPathname()).toBe("/"); // the first tab, not the list again
  });

  test("copies a phrase, and says so if it fails", async () => {
    const tip = TIPS.find(({ phrases }) => phrases)!;
    await open({}, `/lesson/${tip.slug}`);
    copy.mockResolvedValueOnce(true);
    await press(screen.getAllByRole("button", { name: "Copy" })[0]);
    expect(copy).toHaveBeenCalledWith(tip.phrases![0].items[0].de);
    button("Copied");
    await wait(3000);
    expect(screen.queryByRole("button", { name: "Copied" })).toBeNull();

    copy.mockRejectedValueOnce(new Error("No clipboard"));
    await press(screen.getAllByRole("button", { name: "Copy" })[0]);
    screen.getByText("Copying did not work.");
  });

  test("an unknown one leads to the list", async () => {
    await open({}, "/lesson/nothing");
    expect(app.getPathname()).toBe("/b1/lessons");
    await open({}, `/lesson/${first.slug}/questions`);
    expect(app.getPathname()).toBe("/b1/lessons");
  });
});

/** All texts of a screen, one after the other. */
function textOf(node: unknown): string {
  if (typeof node === "string") return node.replaceAll("\u2011", "-");
  if (Array.isArray(node)) return node.map(textOf).join("");
  return node ? textOf((node as { children: unknown }).children) : "";
}

describe("the questions", () => {
  test("all right: the lesson is done, and the next one opens in its place", async () => {
    await open();
    await press(button("Start the lesson"));
    await press(button("Try 5 questions"));
    expect(app.getPathname()).toBe(`/lesson/${first.slug}/questions`);
    await answerAll(first);
    heading("5 / 5 right");
    expect(stored().tips).toEqual({ [first.slug]: today() });
    expect(stored().version).toBe(4);

    screen.getByTestId("confetti", { includeHiddenElements: true });
    const below = screen.getAllByTestId("screen", { includeHiddenElements: true });
    const refs = below.map((area) => area.props.innerViewRef);

    await press(button("Start the lesson"));
    expect(app.getPathname()).toBe(`/lesson/${second.slug}`);
    // A new screen, so it starts at its top.
    expect(refs).not.toContain(screen.getByTestId("screen").props.innerViewRef);
    heading(second.title.en);
    button("Try 5 questions");
    await act(() => router.back());
    expect(app.getPathname()).toBe("/b1");
    screen.getByText(`1 / ${TIPS.length} done`);
  });

  test("few right: back to the rules, and not back into the result", async () => {
    await open({}, `/lesson/${first.slug}`);
    await press(button("Try 5 questions"));
    const scrollTo = jest.mocked(ScrollView.prototype.scrollTo);
    scrollTo.mockClear();
    await answerAll(first, false);
    heading("0 / 5 right");
    expect(screen.queryByTestId("confetti", { includeHiddenElements: true })).toBeNull();
    await press(button("Look at the rules"));
    expect(app.getPathname()).toBe(`/lesson/${first.slug}`);
    // The lesson is at its top again. The questions scroll too, so look at the screen.
    const { innerViewRef } = screen.getByTestId("screen").props;
    const scrolled = scrollTo.mock.contexts.map((area) => (area as ScrollView).props.innerViewRef);
    expect(scrolled).toContain(innerViewRef);
    screen.getByText("Done");
    await press(button("Try 5 questions"));
    screen.getByLabelText("Question 1 of 5");
  });

  test("the lesson is not done before the last answer, and the round goes on later", async () => {
    await open({}, `/lesson/${first.slug}`);
    await press(button("Try 5 questions"));
    await answer(first.exercises[0]);
    await press(button("Next"));
    expect(stored().tips).toEqual({});
    await act(() => router.back());
    expect(app.getPathname()).toBe(`/lesson/${first.slug}`);
    await press(button("Go on with question 2"));
    screen.getByLabelText("Question 2 of 5");
  });

  test("another lesson ends the round", async () => {
    await open({}, `/lesson/${first.slug}`);
    await press(button("Try 5 questions"));
    await act(() => router.back());
    button("Go on with question 1");
    await act(() => router.navigate(`/lesson/${second.slug}`));
    await act(() => router.navigate(`/lesson/${first.slug}`));
    button("Try 5 questions");
  });

  test("the last lesson leads to the list", async () => {
    const tips = Object.fromEntries(TIPS.map(({ slug }) => [slug, "2026-01-02"]));
    await open({ tips }, `/lesson/${first.slug}`);
    await press(button("Try 5 questions"));
    await answerAll(first);
    screen.getByText("You have finished all mini lessons!");
    await press(button("All mini lessons"));
    expect(app.getPathname()).toBe("/b1/lessons");
    await act(() => router.back());
    expect(app.getPathname()).toBe("/b1");
  });

  /** Opens the first exercise of this kind. */
  async function openKind<K extends Exercise["kind"]>(kind: K) {
    const tip = TIPS.find(({ exercises }) => exercises.some((one) => one.kind === kind))!;
    await open({}, `/lesson/${tip.slug}`);
    await press(button("Try 5 questions"));
    const index = tip.exercises.findIndex((one) => one.kind === kind);
    for (const exercise of tip.exercises.slice(0, index)) {
      await answer(exercise);
      await press(button("Next"));
    }
    focus.mockClear();
    announce.mockClear();
    return tip.exercises[index] as Extract<Exercise, { kind: K }>;
  }
  const isNextOff = () => expect(button(/^(Next|See the result)$/)).toBeDisabled();

  test.each(["gap", "reply", "mistake"] as const)(
    "%s: the first tap answers, a double tap does no more",
    async (kind) => {
      const exercise = await openKind(kind);
      isNextOff();
      const [tap] = tapsFor(exercise, false);
      expect(tap().props.accessibilityLanguage).toBe("de");
      await doubleTap(tap, () => button(/^(Next|See the result)$/));
      screen.getByText("Not quite");
      screen.getByText(exercise.meaning.en);
      expect(textsOf(focus.mock.calls)).toEqual(["Not quite"]);
    },
  );

  test("build: place, take back, check", async () => {
    const exercise = await openKind("build");
    const [firstPart, ...rest] = tapsFor(exercise, true);
    const count = tilesOf(exercise.right).length;
    expect(button("Check")).toBeDisabled();
    await press(firstPart());
    expect(announce.mock.calls.at(-1)![0]).toMatch(/: put in place 1$/);
    expect(focus).toHaveBeenCalledTimes(1);

    const placed = within(screen.getByLabelText("Your sentence"));
    await press(placed.getAllByRole("button")[0]);
    expect(announce.mock.calls.at(-1)![0]).toMatch(/: taken back$/);
    expect(placed.queryAllByRole("button")).toHaveLength(0);

    // Right after taking one back, a second tap there does nothing, but another word counts.
    await press(firstPart());
    await press(rest[0]());
    await doubleTap(
      () => placed.getAllByRole("button")[0],
      () => placed.getAllByRole("button")[0],
      firstPart,
    );
    expect(placed.getAllByRole("button")).toHaveLength(2);
    await press(placed.getAllByRole("button")[0]);
    await press(placed.getAllByRole("button")[0]);

    // Quick taps on all words count, but not one more on "Check".
    await doubleTap(firstPart, ...rest, () => button("Check"));
    expect(placed.getAllByRole("button")).toHaveLength(count);
    expect(screen.queryByText("Right!")).toBeNull();
    focus.mockClear();
    await press(button("Check"));
    screen.getByText("Right!");
    expect(textsOf(focus.mock.calls)).toEqual(["Right!"]);
  });
});

test("every deck has its drawing", () => {
  for (const { id } of DECKS) expect(PICTURES[id]?.path).toBeTruthy();
});

describe("a table", () => {
  test("its columns fill the room, and the long texts get more of it", () => {
    const widths = columnWidths([{ word: 40, text: 40 }, { word: 60, text: 250 }], 300);
    expect(widths[0]).toBeGreaterThanOrEqual(40);
    expect(widths[1]).toBeGreaterThan(200);
    expect(widths[0] + widths[1]).toBeLessThanOrEqual(300);
    expect(widths[0] + widths[1]).toBeGreaterThan(297);
  });

  test("is wider than the room before a word breaks", () => {
    expect(columnWidths([{ word: 200.2, text: 300 }, { word: 150, text: 150 }], 300)).toEqual([
      201, 150,
    ]);
  });

  test("shows that it scrolls only if it does, and its cells say their column", async () => {
    const window = Dimensions.get("window");
    await act(() => Dimensions.set({ window: { ...window, width: 390, fontScale: 1 } }));
    await open({}, "/lesson/imperativ");
    expect(
      screen.queryAllByTestId("table-scroll-bar", { includeHiddenElements: true }),
    ).toHaveLength(0);
    const [table] = findTip("imperativ")!.rules.flatMap((rule) => rule.table ?? []);
    const cell = withoutMarks(table.rows[0][1] as string);
    screen.getAllByLabelText(`${table.columns[1] as string}: ${cell}`);

    await act(() => Dimensions.set({ window: { ...window, width: 320, fontScale: 3 } }));
    expect(
      screen.queryAllByTestId("table-scroll-bar", { includeHiddenElements: true }).length,
    ).toBeGreaterThan(0);
    await act(() => Dimensions.set({ window }));
  });
});
