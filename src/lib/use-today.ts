import { useSyncExternalStore } from "react";
import { localDay } from "./day";
import { createStore } from "./store";

const CHECK_EVERY_MS = 60_000;

const store = createStore<string | null>(null);

/**
 * The calendar day. Null while prerendering and hydrating (D34), but known in the
 * first render after a navigation, so that the focus finds the right heading.
 */
export function useToday(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => store.get() ?? localDay(Date.now()),
    () => null,
  );
}

function subscribe(listener: () => void): () => void {
  // One function per component: the document ignores a listener it already has,
  // and the first component to leave would remove it for all.
  function check() {
    const today = localDay(Date.now());
    if (today !== store.get()) store.set(today);
  }

  const unsubscribe = store.subscribe(listener);
  check();
  const interval = window.setInterval(check, CHECK_EVERY_MS);
  document.addEventListener("visibilitychange", check);
  return () => {
    unsubscribe();
    window.clearInterval(interval);
    document.removeEventListener("visibilitychange", check);
  };
}
