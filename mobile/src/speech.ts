import { requireOptionalNativeModule } from "expo";
import { useIsFocused } from "expo-router";
import { useEffect, useSyncExternalStore } from "react";
import { AppState } from "react-native";
import { createStore } from "../../src/lib/store";
import { germanVoice, type Voice } from "./voice";

type Package = typeof import("expo-speech");

// Not in an app that was built before the package was added, which would stop here.
const Speech = requireOptionalNativeModule("ExpoSpeech")
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    (require("expo-speech") as Package)
  : null;

const NORMAL = 1;
const SLOW = 0.75;

const voice = createStore<Voice | null | undefined>(Speech ? undefined : null);
const playing = createStore<string | null>(null); // the id of what is read now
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

/** Reads a German text, in the place of what is read now. Only after a tap on a button. */
export function play(id: string, text: string, isSlow = false): void {
  const now = voice.get();
  if (!Speech || !now) return;
  silence();
  const number = ++lastPlay;
  playing.set(id);

  /** The news about an older text can come late. */
  const ifLast = (then: () => void) => () => {
    if (number === lastPlay) then();
  };
  const end = ifLast(() => playing.set(null));
  Speech.speak(text, {
    language: "de", // Android looks at it before the voice
    voice: now.identifier,
    rate: isSlow ? SLOW : NORMAL, // always, because Android keeps the last one
    useApplicationAudioSession: false, // else the switch for silent mode of an iPhone mutes it
    onDone: end,
    onStopped: end,
    onError: ifLast(() => {
      playing.set(null);
      broken.add(now.identifier);
      void look().then(ifLast(() => play(id, text, isSlow)));
    }),
  });
}

export function silence(): void {
  lastPlay++; // also while "onError" looks for another voice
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
