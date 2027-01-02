import { act } from "@testing-library/react";
import { vi } from "vitest";

/** In the place of the Audio of a browser, which jsdom does not have. */
export class FakeAudio extends EventTarget {
  paused = true;
  readyState = 0;
  currentTime = 0;
  playbackRate = 1;
  defaultPlaybackRate = 1;
  src: string;

  constructor(src: string) {
    super();
    this.src = src;
    players.push(this);
  }
  play(): Promise<void> {
    this.paused = false;
    return new Promise((_, reject) => (this.reject = reject));
  }
  pause() {
    this.paused = true;
  }
  removeAttribute() {
    this.src = "";
  }
  load() {}
  private reject: (error: Error) => void = () => {};

  /** What the browser does. */
  loads() {
    this.readyState = 1;
    this.tell("loadedmetadata");
  }
  playsTo(seconds: number) {
    this.currentTime = seconds;
    this.tell("timeupdate");
  }
  ends() {
    this.paused = true;
    this.tell("pause");
    this.tell("ended");
  }
  async fails(name = "NotSupportedError") {
    await act(async () => this.reject(new DOMException("", name)));
  }
  tell(type: string) {
    act(() => void this.dispatchEvent(new Event(type)));
  }
}

/** All since the last "fakeAudio()". */
export const players: FakeAudio[] = [];

/** The addresses of those that play now. */
export const playing = () => players.filter(({ paused }) => !paused).map(({ src }) => src);

export function fakeAudio(): void {
  players.length = 0;
  vi.stubGlobal("Audio", FakeAudio);
}
