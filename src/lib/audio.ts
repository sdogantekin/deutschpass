import { useEffect, useSyncExternalStore } from "react";
import { audioPath } from "./audio-files";
import { onVisibilityChange } from "./on-visibility-change";
import { createStore } from "./store";

const SLOW = 0.8;

/** What is played, or was: "at" in seconds of the recording. */
type Sound = { name: string; state: "playing" | "paused" | "failed"; at: number };

const sound = createStore<Sound | null>(null);
let player: HTMLAudioElement | undefined; // of this sound, once it was played

export const rateOf = (isSlow: boolean) => (isSlow ? SLOW : 1);

function drop(): void {
  const old = player;
  player = undefined; // its last events do not count
  if (!old) return;
  old.pause();
  old.removeAttribute("src"); // stops loading
  old.load();
}

function create(name: string): HTMLAudioElement {
  const mine = new Audio(audioPath(name));
  const on = (type: string, change: (now: Sound) => Partial<Sound>) =>
    mine.addEventListener(type, () => {
      const now = sound.get();
      if (player === mine && now) sound.set({ ...now, ...change(now) });
    });
  // Before that, a browser can forget the place.
  mine.addEventListener("loadedmetadata", () => {
    const at = sound.get()?.at;
    if (player === mine && at) mine.currentTime = at;
  });
  // The keys of a keyboard or of headphones can change it too.
  on("play", () => ({ state: "playing" }));
  on("pause", () => ({ state: "paused" }));
  on("timeupdate", ({ at }) => ({ at: mine.readyState > 0 ? mine.currentTime : at }));
  on("ended", () => ({ state: "paused", at: Infinity }));
  on("error", () => ({ state: "failed" }));
  return mine;
}

/** In the place of what plays now. Only after a click on a button. */
export function play(name: string, at = 0, isSlow = false): void {
  const now = sound.get();
  if (now?.name !== name || now.state === "failed") drop();
  sound.set({ name, state: "playing", at });
  const isNew = !player;
  const mine = (player ??= create(name));
  // Loading sets the rate back to the default. The pitch stays.
  mine.defaultPlaybackRate = mine.playbackRate = rateOf(isSlow);
  if (!isNew && mine.readyState > 0) mine.currentTime = at;
  mine.play().catch((error: DOMException) => {
    // Somebody paused it before it was loaded.
    if (player !== mine || error.name === "AbortError") return;
    sound.set({ ...sound.get()!, state: error.name === "NotAllowedError" ? "paused" : "failed" });
  });
}

/** "play" with its place goes on. */
export function pause(): void {
  const now = sound.get();
  if (now?.state !== "playing") return;
  player?.pause();
  sound.set({ ...now, state: "paused" });
}

/** To another place of a recording, which plays on or stays silent. */
export function seek(name: string, at: number): void {
  const now = sound.get();
  const isSame = now?.name === name;
  if (!isSame) drop();
  sound.set({ name, state: isSame ? now.state : "paused", at });
  if (player && player.readyState > 0) player.currentTime = at;
}

export function setSlow(isSlow: boolean): void {
  if (player) player.defaultPlaybackRate = player.playbackRate = rateOf(isSlow);
}

/** Stops, and forgets the place. */
export function silence(): void {
  drop();
  if (sound.get()) sound.set(null);
}

/** Undefined: it was not played, or another one came after it. */
export function useSoundState(name: string): Sound["state"] | undefined {
  return useSyncExternalStore(
    sound.subscribe,
    () => {
      const now = sound.get();
      return now?.name === name ? now.state : undefined;
    },
    () => undefined,
  );
}

/** Where a recording is, in seconds. 0: at the start, or another one plays. */
export function usePlace(name: string): number {
  return useSyncExternalStore(
    sound.subscribe,
    () => {
      const now = sound.get();
      return now?.name === name ? now.at : 0;
    },
    () => 0,
  );
}

/** Nothing plays on when the user leaves the page, the tab, or "part" of it, like a card. */
export function useSilenceAfter(part: unknown): void {
  useEffect(() => silence, [part]);
  useEffect(
    () =>
      onVisibilityChange(() => {
        if (document.visibilityState === "hidden") pause();
      }),
    [],
  );
}
