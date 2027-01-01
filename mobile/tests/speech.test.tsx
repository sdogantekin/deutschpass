import { act } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen } from "expo-router/testing-library";
import { AppState } from "react-native";
import { State, type TapGesture } from "react-native-gesture-handler";
import { fireGestureHandler, getByGestureTestId } from "react-native-gesture-handler/jest-utils";
import type { Card } from "../../src/b1/card";
import { startCardSession } from "../../src/b1/card-session";
import { ALL_CARDS, DECKS } from "../../src/b1/decks";
import { setLanguage } from "../../src/i18n";
import { updateProgress } from "../../src/progress";
import { emptyProgress } from "../../src/progress/progress";
import { silence } from "../src/speech";
import { createFakeStorage } from "./fake-storage";
import { ANNA, appGoes, fakeSpeech, lastOptions, spoken } from "./fake-speech";
import { button, press, wait } from "./taps";

const mockStorage = createFakeStorage();
// A getter, because the imports above need it before it is there.
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  get default() {
    return mockStorage;
  },
}));
jest.mock("expo-speech", () => jest.requireActual("./fake-speech").fakeSpeech);
jest.spyOn(AppState, "addEventListener");

const person = ALL_CARDS.find(({ feminine }) => feminine)!;
const verb = ALL_CARDS.find(({ de }) => de.startsWith("sich "))!;
const SECOND = { ...ANNA, identifier: "de-de-x-deb-local" };

beforeAll(() => jest.useFakeTimers({ doNotFake: ["setImmediate"] }));
afterAll(() => jest.useRealTimers());

async function open(...cards: Card[]) {
  setLanguage("en");
  mockStorage.saved.set("deutschpass.progress", JSON.stringify(emptyProgress()));
  updateProgress((current) => current); // reads the storage again
  const { deckId } = cards[0];
  startCardSession(
    deckId,
    cards.map(({ id }) => id),
  );
  await renderRouter("./app", { initialUrl: `/cards/${deckId}` });
  // For "firstTap": renderRouter starts this clock again at 0 each time, a phone does not.
  jest.spyOn(performance, "now").mockImplementation(() => Date.now());
  await appGoes("active"); // looks for the voices of this test
  await wait();
  fakeSpeech.speak.mockClear();
  fakeSpeech.stop.mockClear();
}

/** The last one with this id: the other side of a card that was turned has the same. */
async function tapSpeaker(id: string) {
  await act(() => {
    fireGestureHandler<TapGesture>(getByGestureTestId(`speaker ${id}`) as TapGesture, [
      { state: State.BEGAN },
      { state: State.ACTIVE },
      { state: State.END },
    ]);
  });
  await wait();
}

const speakers = () => screen.queryAllByRole("button", { name: /^(Listen|Stop): / });
const isPlaying = () => screen.queryAllByRole("button", { name: /^Stop: / }).length > 0;

beforeEach(() => {
  fakeSpeech.voices = [ANNA];
});

test("nothing is read without a tap", async () => {
  await open(person);
  await press(button("Show answer"));
  expect(speakers()).toHaveLength(3); // the word and both examples
  expect(spoken()).toEqual([]);
});

test("a tap reads the word with its article, and the next one stops", async () => {
  await open(person);
  await tapSpeaker(person.id);
  expect(spoken()).toEqual([`${person.article} ${person.de}, die ${person.feminine}`]);
  expect(lastOptions()).toMatchObject({
    language: "de",
    voice: ANNA.identifier,
    rate: 1,
    useApplicationAudioSession: false,
  });
  expect(isPlaying()).toBe(true);
  expect(screen.queryByRole("button", { name: "Show answer" })).toBeTruthy(); // not turned

  await tapSpeaker(person.id);
  expect(fakeSpeech.stop).toHaveBeenCalledTimes(1);
  expect(spoken()).toHaveLength(1);
  expect(isPlaying()).toBe(false);
});

test("a verb is read as it is written", async () => {
  await open(verb);
  await tapSpeaker(verb.id);
  expect(spoken()).toEqual([verb.de]);
});

test("the examples are read without brackets, and a new one stops the former", async () => {
  await open(person);
  await press(button("Show answer"));
  await tapSpeaker(`${person.id} 1`);
  const former = lastOptions();
  await tapSpeaker(`${person.id} 2`);
  expect(spoken()).toEqual([
    person.exampleMarked.replace(/[[\]]/g, ""),
    person.second.marked.replace(/[[\]]/g, ""),
  ]);
  expect(fakeSpeech.stop).toHaveBeenCalledTimes(1);

  await act(() => former.onStopped()); // the phone says so later
  expect(isPlaying()).toBe(true);
  await act(() => lastOptions().onDone());
  expect(isPlaying()).toBe(false);
});

test("screen readers: the double tap does the same", async () => {
  await open(person);
  const [speaker] = speakers();
  await act(() => speaker.props.onAccessibilityTap());
  expect(spoken()).toHaveLength(1);
});

test("stops with the next card", async () => {
  const other = DECKS.find(({ id }) => id === person.deckId)!.cards.find(
    ({ id }) => id !== person.id,
  )!;
  await open(person, other);
  await press(button("Show answer"));
  await tapSpeaker(`${person.id} 1`);
  await press(button("Yes"));
  await wait(1000);
  expect(fakeSpeech.stop).toHaveBeenCalledTimes(1);
  expect(isPlaying()).toBe(false);
});

test("stops when the user leaves the screen", async () => {
  await open(person);
  await tapSpeaker(person.id);
  await act(() => router.navigate("/about"));
  expect(fakeSpeech.stop).toHaveBeenCalledTimes(1);
});

test("stops when the app goes to the background", async () => {
  await open(person);
  await tapSpeaker(person.id);
  await appGoes("background");
  expect(fakeSpeech.stop).toHaveBeenCalledTimes(1);
  expect(isPlaying()).toBe(false);
});

test("no speaker without a German voice, until the phone has one", async () => {
  fakeSpeech.voices = [{ ...ANNA, language: "tr-TR" }];
  await open(person);
  expect(speakers()).toEqual([]);

  fakeSpeech.voices = [ANNA]; // from the settings of the phone
  await appGoes("active");
  expect(speakers()).toHaveLength(1);
});

test("a voice that fails gives way to the next one, until the user comes back", async () => {
  fakeSpeech.voices = [ANNA, SECOND];
  await open(person);
  await tapSpeaker(person.id);
  await act(async () => lastOptions().onError());
  expect(fakeSpeech.speak.mock.calls.map(([, { voice }]) => voice)).toEqual([
    ANNA.identifier,
    SECOND.identifier,
  ]);
  await act(async () => lastOptions().onError());
  expect(spoken()).toHaveLength(2);
  expect(speakers()).toEqual([]);

  await appGoes("active");
  expect(speakers()).toHaveLength(1);
});

test("nothing is read if the user leaves while the next voice is looked for", async () => {
  fakeSpeech.voices = [ANNA, SECOND];
  await open(person);
  await tapSpeaker(person.id);
  await act(async () => {
    lastOptions().onError();
    silence(); // as with the next card, another screen, or the background
  });
  await wait();
  expect(spoken()).toHaveLength(1);
  expect(isPlaying()).toBe(false);
});
