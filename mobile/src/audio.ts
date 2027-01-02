import { requireOptionalNativeModule } from "expo";
import type { AudioPlayer } from "expo-audio";
import { useIsFocused } from "expo-router";
import { useEffect, useSyncExternalStore } from "react";
import { AppState, Platform } from "react-native";
import { createStore } from "../../src/lib/store";
import { audioFile } from "./audio-files";

// Not in an app that was built before the package was added, which would stop here.
const Audio = requireOptionalNativeModule("ExpoAudio")
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    (require("expo-audio") as typeof import("expo-audio"))
  : null;

const SLOW = 0.8;
const TICK_MS = 250;
const END_MS = 300; // in which the phone says that a stop was the end
export const END = Infinity; // as the place where a recording is

/** What is played, or was: "at" in seconds of the recording. */
type Sound = { name: string; isPlaying: boolean; at: number };

const sound = createStore<Sound | null>(null);
let player: AudioPlayer | undefined; // only while it plays, so that nothing starts again by itself
let isReady = false; // "player" can go to another place
let seeks = 0; // that the phone has not done yet
let mode: Promise<unknown> | undefined;

/**
 * A tap is a wish to hear it, also in silent mode. The music of another app waits. Android does
 * both by itself.
 */
function prepare(): Promise<unknown> | undefined {
  if (Platform.OS === "ios") {
    mode ??= Audio!
      .setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "doNotMix" })
      .catch(() => {});
  }
  return mode;
}

AppState.addEventListener("change", (state) => {
  if (state === "background") pause();
});

export const hasAudio = (name: string) => audioFile(name) !== undefined && Audio !== null;

export const rateOf = (isSlow: boolean) => (isSlow ? SLOW : 1);

function drop(): void {
  const old = player;
  player = undefined;
  isReady = false;
  seeks = 0;
  old?.pause(); // gives the music of other apps back
  old?.remove();
  old?.release();
}

/** In the place of what plays now. Only after a tap on a button. */
export function play(name: string, at = 0, isSlow = false): void {
  const file = audioFile(name);
  if (!Audio || file === undefined) return;
  drop();
  const mine = Audio.createAudioPlayer(file, { updateInterval: TICK_MS });
  player = mine;
  sound.set({ name, isPlaying: true, at });
  mine.setPlaybackRate(rateOf(isSlow)); // keeps the pitch

  let isStarted = false;
  /** An iPhone can only go to a place in a recording that is loaded. */
  async function start() {
    if (isStarted) return;
    isStarted = true;
    await prepare();
    if (player !== mine) return;
    isReady = true;
    const place = sound.get()?.at;
    if (place) await mine.seekTo(place, 0, 0);
    if (player === mine) mine.play();
  }
  let wasHeard = false;
  mine.addListener("playbackStatusUpdate", (status) => {
    if (player !== mine) return;
    if (status.error) return silence();
    if (status.didJustFinish) {
      drop();
      return sound.set({ name, isPlaying: false, at: END });
    }
    if (status.isLoaded) void start();
    if (status.playing) wasHeard = true;
    if (!wasHeard || status.isBuffering || seeks > 0) return;
    sound.set({ name, isPlaying: true, at: status.currentTime });
    // It was the end, or something else stopped it, for example a call. The package would play on
    // after the call. Headphones that are pulled out stop only an iPhone.
    if (status.playing) return;
    setTimeout(() => {
      if (player === mine && !mine.playing && !mine.isBuffering) pause();
    }, END_MS);
  });
  if (mine.isLoaded) void start();
}

/** "play" with its place goes on. */
export function pause(): void {
  drop();
  const now = sound.get();
  if (now?.isPlaying) sound.set({ ...now, isPlaying: false });
}

/** To another place of a recording, which plays on or stays silent. */
export function seek(name: string, at: number): void {
  const now = sound.get();
  const isPlaying = now?.name === name && now.isPlaying;
  sound.set({ name, isPlaying, at });
  if (!player || !isReady) return; // it starts there
  const mine = player;
  seeks++;
  // At the very end, an iPhone would not say that it is over.
  void mine.seekTo(Math.min(at, mine.duration - 0.2), 0, 0).finally(() => {
    if (player !== mine) return;
    seeks--;
    // There the package gives the music of other apps back while it seeks.
    if (Platform.OS === "android") mine.play();
  });
}

export function setSlow(isSlow: boolean): void {
  player?.setPlaybackRate(rateOf(isSlow));
}

/** Stops, and forgets the place. */
export function silence(): void {
  drop();
  if (sound.get()) sound.set(null);
}

export function useIsPlaying(name: string): boolean {
  return useSyncExternalStore(sound.subscribe, () => {
    const now = sound.get();
    return now?.name === name && now.isPlaying;
  });
}

/** Where a recording is, in seconds. 0: at the start, or another one plays. */
export function usePlace(name: string): number {
  return useSyncExternalStore(sound.subscribe, () => {
    const now = sound.get();
    return now?.name === name ? now.at : 0;
  });
}

/** Nothing plays on when the user leaves the screen, or "part" of it, like a card. */
export function useSilenceAfter(part: unknown): void {
  const isFocused = useIsFocused();
  useEffect(() => silence, [part, isFocused]);
}
