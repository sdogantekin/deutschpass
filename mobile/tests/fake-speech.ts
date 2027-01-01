import { act } from "@testing-library/react-native";
import { AppState } from "react-native";
import type { Voice } from "../src/voice";

type Options = {
  voice: string;
  rate: number;
  language: string;
  useApplicationAudioSession: boolean;
  onStart: () => void;
  onBoundary: (word: { charIndex: number }) => void;
  onDone: () => void;
  onStopped: () => void;
  onError: () => void;
};

export const ANNA = {
  identifier: "com.apple.voice.compact.de-DE.Anna",
  name: "Anna",
  quality: "Default",
  language: "de-DE",
};

/** Instead of "expo-speech": what the phone reads, and which voices it has. */
export const fakeSpeech = {
  voices: [ANNA],
  speak: jest.fn<void, [string, Options]>(),
  stop: jest.fn(async () => {}),
  getAvailableVoicesAsync: async (): Promise<Voice[]> => fakeSpeech.voices,
};

/** The texts that were read, in their order. */
export const spoken = () => fakeSpeech.speak.mock.calls.map(([text]) => text);

export const lastOptions = () => fakeSpeech.speak.mock.lastCall![1];

/** The user leaves the app or comes back to it. Needs a spy on AppState.addEventListener. */
export async function appGoes(state: "background" | "active"): Promise<void> {
  const listeners = jest.mocked(AppState.addEventListener).mock.calls;
  await act(async () => {
    for (const [event, listener] of listeners) if (event === "change") listener(state);
  });
}
