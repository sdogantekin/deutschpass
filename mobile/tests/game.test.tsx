import { act } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen } from "expo-router/testing-library";
import { AccessibilityInfo } from "react-native";
import { ALL_CARDS } from "../../src/b1/decks";
import { capital, gameWord, LETTERS, MAX_WRONG, WORDS } from "../../src/b1/game";
import { closeFinishedGame, currentGame, startGame } from "../../src/b1/game-session";
import { setLanguage } from "../../src/i18n";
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
  startGame([]); // over, so it closes
  closeFinishedGame();
  setLanguage("en");
  focus.mockReset();
  announce.mockReset();
});

function current() {
  const { cards, position } = currentGame()!;
  const card = cards[position];
  const letters = [...new Set(gameWord(card.de)!.toLowerCase())];
  return { card, right: letters, wrong: LETTERS.filter((letter) => !letters.includes(letter)) };
}
const key = (letter: string) => button(capital(letter));

async function solve() {
  for (const letter of current().right) await press(key(letter));
}
async function lose() {
  for (const letter of current().wrong.slice(0, MAX_WRONG)) await press(key(letter));
}

test("a round from start to end, and another one", async () => {
  await open();
  const before = stored();
  await press(button("Play"));
  expect(app.getPathname()).toBe("/game");
  screen.getByText(/^Look at the meaning/);
  await press(button("Start"));

  for (let number = 1; number <= WORDS; number++) {
    screen.getByLabelText(`Word ${number} of ${WORDS}`);
    const { card } = current();
    heading(card.en);
    if (number < WORDS) await solve();
    else await lose();
    screen.getByText(number < WORDS ? "Right!" : "This was the word");
    screen.getByText(card.exampleEn);
    await press(button(number < WORDS ? "Next" : "See the result"));
  }
  heading(`${WORDS - 1} / ${WORDS} words`);
  screen.getByText("Nice, you got most of them.");
  expect(screen.getAllByLabelText("Right")).toHaveLength(WORDS - 1);
  expect(screen.getAllByLabelText("Wrong")).toHaveLength(1);
  expect(stored()).toEqual(before); // the game saves nothing (D61)

  const last = currentGame()!.cards.map(({ id }) => id);
  await press(button("Play again"));
  screen.getByLabelText(`Word 1 of ${WORDS}`);
  expect(currentGame()!.cards.some(({ id }) => last.includes(id))).toBe(false);
});

test("letters: read out, marked, and used only once", async () => {
  await open({}, "/game");
  await press(button("Start"));
  const { right, wrong } = current();
  expect(key(right[0]).props.accessibilityLanguage).toBe("de");
  await press(key(right[0]));
  expect(announce.mock.calls.at(-1)![0]).toMatch(
    new RegExp(`^${capital(right[0])}: right, place: `),
  );
  expect(button(`${capital(right[0])}, Right`)).toBeDisabled();
  await press(key(wrong[0]));
  expect(announce.mock.calls.at(-1)![0]).toBe(
    `${capital(wrong[0])}: wrong, tries left: ${MAX_WRONG - 1}`,
  );
  screen.getByLabelText(`Tries left: ${MAX_WRONG - 1}`);
  await press(button(`${capital(wrong[0])}, Wrong`));
  screen.getByLabelText(`Tries left: ${MAX_WRONG - 1}`);
});

test("quick taps on different letters all count", async () => {
  await open({}, "/game");
  await press(button("Start"));
  const [first, second, third] = current().wrong;
  await doubleTap(
    () => key(first),
    () => key(second),
    () => key(third),
  );
  screen.getByLabelText(`Tries left: ${MAX_WRONG - 3}`);
});

test("a double tap on the last letter or on Next does nothing else", async () => {
  await open({}, "/game");
  await press(button("Start"));
  const { right, card } = current();
  for (const letter of right.slice(0, -1)) await press(key(letter));
  focus.mockClear();
  await doubleTap(
    () => key(right.at(-1)!),
    () => button("Next"),
  );
  heading(card.en);
  expect(textsOf(focus.mock.calls)).toEqual(["Right!"]);

  const next = currentGame()!.cards[1];
  focus.mockClear();
  await doubleTap(
    () => button("Next"),
    () => key("e"),
  );
  heading(next.en);
  expect(textsOf(focus.mock.calls)).toEqual([next.en]);
  expect(currentGame()!.guesses[1]).toEqual([]);
});

test("leaving keeps the round, but not an old result", async () => {
  await open();
  await press(button("Play"));
  await press(button("Start"));
  await press(key(current().wrong[0]));
  await act(() => router.back());
  await press(button("Play"));
  screen.getByLabelText(`Tries left: ${MAX_WRONG - 1}`);

  for (let number = 1; number <= WORDS; number++) {
    await solve();
    await press(button(/^(Next|See the result)$/));
  }
  heading(`${WORDS} / ${WORDS} words`);
  await act(() => router.back());
  await press(button("Play"));
  button("Start");
});

test("every word of the game has its letters on the keys", () => {
  for (const { de } of ALL_CARDS) {
    for (const letter of gameWord(de)?.toLowerCase() ?? "") expect(LETTERS).toContain(letter);
  }
});
