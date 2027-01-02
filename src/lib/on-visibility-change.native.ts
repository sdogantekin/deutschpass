import { AppState } from "react-native";

/** Calls the listener when the user leaves the app or comes back. Returns a function that stops it. */
export function onVisibilityChange(listener: () => void): () => void {
  const subscription = AppState.addEventListener("change", () => listener());
  return () => subscription.remove();
}
