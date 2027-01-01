import { requireOptionalNativeModule } from "expo";
import { useIsFocused } from "expo-router";
import { useEffect, useSyncExternalStore } from "react";
import { AppState, Platform } from "react-native";
import { createStore } from "../../src/lib/store";
import { germanVoice, type Voice } from "./voice";
import { createVoiceClock, type PlayTime } from "./voice-clock";

type Package = typeof import("expo-speech");

// Not in an app that was built before the package was added, which would stop here.
const Speech = requireOptionalNativeModule("ExpoSpeech")
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    (require("expo-speech") as Package)
  : null;

const NORMAL = 1;
const SLOW = 0.75;

// Measured with our texts, with Anna and with a voice of Google.
const MS_PER_CHAR = Platform.OS === "ios" ? 62 : 65;
const SLOW_LENGTH = Platform.OS === "ios" ? 1.1 : 1.18;
const TICK_MS = 250;

const voice = createStore<Voice | null | undefined>(Speech ? undefined : null);
const playing = createStore<string | null>(null); // the id of what is read now
const time = createStore<({ id: string } & PlayTime) | null>(null); // stays after the end
const measured = new Map<string, number>(); // lengths of texts that were read to the end
let ticker: ReturnType<typeof setInterval> | undefined;
const broken = new Set<string>(); // voices that could not read, for example not loaded yet
let isWatching = false;
let lastPlay = 0;

async function look(): Promise<void> {
  const voices = await Speech?.getAvailableVoicesAsync().catch(() => []);
  voice.set(germanVoice((voices ?? []).filter(({ identifier }) => !broken.has(identifier))));
}

/** Looks for a German voice, and again each time the user comes back to the app. */
export function findVoice(): void {
  if (!Speech || isWatching) return;
  isWatching = true;
  void look();
  AppState.addEventListener("change", (state) => {
    if (state === "background") silence();
    if (state !== "active") return;
    broken.clear();
    void look();
  });
}

/** Undefined: not known yet. Null: the phone has none, so nothing is offered. */
export function useGermanVoice(): Voice | null | undefined {
  useEffect(findVoice, []);
  return useSyncExternalStore(voice.subscribe, voice.get);
}

const keyOf = (text: string, isSlow: boolean) => `${voice.get()?.identifier} ${isSlow} ${text}`;

const expectedLength = (text: string, isSlow: boolean) =>
  measured.get(keyOf(text, isSlow)) ?? text.length * MS_PER_CHAR * (isSlow ? SLOW_LENGTH : 1);

/** About how long the voice needs for a text, in ms. */
export function useExpectedLength(text: string, isSlow: boolean): number {
  return useSyncExternalStore(time.subscribe, () => expectedLength(text, isSlow));
}

/** Where the voice is in the text with this id. Null: at the start, and not playing. */
export function usePlayTime(id: string): PlayTime | null {
  return useSyncExternalStore(time.subscribe, () => (time.get()?.id === id ? time.get() : null));
}

/** Reads a German text, in the place of what is read now. Only after a tap on a button. */
export function play(id: string, text: string, isSlow = false): void {
  const now = voice.get();
  if (!Speech || !now) return;
  silence();
  const number = ++lastPlay;
  const expected = expectedLength(text, isSlow);
  const isMeasured = measured.has(keyOf(text, isSlow));
  let clock: ReturnType<typeof createVoiceClock> | undefined; // from the first sound
  playing.set(id);
  time.set({ id, passed: 0, length: expected });

  /** The news about an older text can come late. */
  const ifLast = (then: () => void) => () => {
    if (number === lastPlay) then();
  };
  const end = ifLast(() => {
    clearInterval(ticker);
    playing.set(null);
  });
  Speech.speak(text, {
    language: "de", // Android looks at it before the voice
    voice: now.identifier,
    rate: isSlow ? SLOW : NORMAL, // always, because Android keeps the last one
    useApplicationAudioSession: false, // else the switch for silent mode of an iPhone mutes it
    onStart: ifLast(() => {
      const started = createVoiceClock(text.length, expected, performance.now());
      clock = started;
      ticker = setInterval(() => time.set({ id, ...started.at(performance.now()) }), TICK_MS);
    }),
    onBoundary: ({ charIndex }: { charIndex: number }) => {
      if (!isMeasured) clock?.word(charIndex, performance.now());
    },
    onDone: ifLast(() => {
      const length = clock?.at(performance.now()).passed ?? expected;
      if (clock) measured.set(keyOf(text, isSlow), length);
      time.set({ id, passed: length, length });
      end();
    }),
    onStopped: end,
    onError: ifLast(() => {
      end();
      time.set(null);
      broken.add(now.identifier);
      void look().then(ifLast(() => play(id, text, isSlow)));
    }),
  });
}

export function silence(): void {
  lastPlay++; // also while "onError" looks for another voice
  clearInterval(ticker);
  if (time.get()) time.set(null);
  if (playing.get() === null) return;
  playing.set(null);
  void Speech?.stop().catch(() => {});
}

export function useIsPlaying(id: string): boolean {
  return useSyncExternalStore(playing.subscribe, () => playing.get() === id);
}

/** Nothing is read on when the user leaves the screen, or "part" of it, like a card. */
export function useSilenceAfter(part: unknown): void {
  const isFocused = useIsFocused();
  useEffect(() => silence, [part, isFocused]);
}
