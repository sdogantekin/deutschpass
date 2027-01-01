import { act } from "@testing-library/react-native";
import { AppState } from "react-native";

type Status = {
  isLoaded: boolean;
  isBuffering: boolean;
  playing: boolean;
  currentTime: number;
  didJustFinish: boolean;
  error: string | null;
};

/** What the phone did, in order: "play cards/wohnen-001-word", "seek 12", "rate 0.8", ... */
export const log: string[] = [];

class FakePlayer {
  isLoaded = false;
  playing = false;
  isBuffering = false;
  duration = 30;
  currentTime = 0;
  isGone = false;
  listeners: ((status: Status) => void)[] = [];
  constructor(readonly name: string) {}

  addListener(_event: string, listener: (status: Status) => void) {
    this.listeners.push(listener);
  }
  tell(status: Partial<Status> = {}) {
    const { isLoaded, playing, currentTime } = this;
    const all = { isLoaded, playing, currentTime, isBuffering: false, didJustFinish: false };
    this.listeners.forEach((listener) => listener({ ...all, error: null, ...status }));
  }
  play() {
    if (this.isGone) throw new Error("played after release()");
    this.playing = true;
    log.push(`play ${this.name}`);
  }
  pause() {
    if (this.playing) log.push("pause");
    this.playing = false;
  }
  setPlaybackRate(rate: number) {
    log.push(`rate ${rate}`);
  }
  async seekTo(at: number) {
    this.currentTime = at;
    log.push(`seek ${Math.round(at * 10) / 10}`);
  }
  remove() {}
  release() {
    this.isGone = true;
  }
}

export let player: FakePlayer;

/** Instead of "expo-audio". */
export const createAudioPlayer = (name: string) => (player = new FakePlayer(name));
export const setAudioModeAsync = jest.fn(async () => {});

/** The phone has loaded the recording, and it plays. */
export const loads = () =>
  act(async () => {
    player.isLoaded = true;
    player.tell();
    for (let turn = 0; turn < 5; turn++) await null;
    player.tell();
  });

export const playsTo = (currentTime: number) =>
  act(() => {
    player.currentTime = currentTime;
    player.tell();
  });

export const ends = () =>
  act(() => {
    player.playing = false;
    player.tell({ didJustFinish: true });
  });

/** A call, or headphones that are pulled out. */
export const isStopped = () =>
  act(() => {
    player.playing = false;
    player.tell();
  });

export const fails = () => act(() => player.tell({ isLoaded: false, error: "broken" }));

/** The user leaves the app or comes back to it. */
export async function appGoes(state: "background" | "active"): Promise<void> {
  const listeners = jest.mocked(AppState.addEventListener).mock.calls;
  await act(async () => {
    for (const [event, listener] of listeners) if (event === "change") listener(state);
  });
}
