import { useSyncExternalStore } from "react";
import { createStore } from "../lib/store";
import { emptyProgress, parseProgress, type Progress } from "./progress";
import { onOtherTabChange, readStored, writeStored } from "./storage";

export type * from "./progress";

export type Snapshot = {
  progress: Progress;
  // unsaved: storage is blocked or full. newer: a newer app version wrote the data.
  // In both cases, changes stay in memory.
  status: "saved" | "unsaved" | "newer";
};

const store = createStore<Snapshot | null>(null);

// The text this tab last read or wrote. Memory counts only while storage still
// holds it. Otherwise another tab saved something, and storage wins.
let lastRaw: string | null = null;
let lastRawIsDamaged = false;

if (typeof window !== "undefined") {
  onOtherTabChange(() => sync(readStored()));
}

/** Null while prerendering and hydrating. Show a neutral placeholder then. */
export function useProgress(): Snapshot | null {
  return useSyncExternalStore(store.subscribe, read, () => null);
}

/** Return the same object from `change` to change nothing. Never modify it. */
export function updateProgress(change: (progress: Progress) => Progress): void {
  const stored = readStored();
  const current = sync(stored);

  const progress = change(current.progress);
  if (progress === current.progress) return;

  if (current.status === "newer") {
    store.set({ progress, status: "newer" });
    return;
  }
  const raw = JSON.stringify(progress);
  // Without a successful read, a write could replace data of a newer version.
  const saved =
    stored !== undefined && writeStored(raw, lastRawIsDamaged ? lastRaw : null);
  if (saved) {
    lastRaw = raw;
    lastRawIsDamaged = false;
  }
  store.set({ progress, status: saved ? "saved" : "unsaved" });
}

/**
 * Reads the storage the first time. Already while rendering, so that a page opened
 * by a link knows the progress before it gets the focus. Nobody listens yet then.
 */
function read(): Snapshot {
  return store.get() ?? sync(readStored());
}

/** Brings memory in line with what was just read, and notifies only on a change. */
function sync(stored: string | null | undefined): Snapshot {
  const memory = store.get();
  const next = snapshotAfterRead(stored, memory);
  if (next !== memory) store.set(next);
  return next;
}

function snapshotAfterRead(
  stored: string | null | undefined,
  memory: Snapshot | null,
): Snapshot {
  if (stored === undefined) {
    if (!memory) return { progress: emptyProgress(), status: "unsaved" };
    return memory.status === "saved"
      ? { progress: memory.progress, status: "unsaved" }
      : memory;
  }
  if (memory && stored === lastRaw) return memory;

  lastRaw = stored;
  lastRawIsDamaged = false;
  if (stored === null) return { progress: emptyProgress(), status: "saved" };

  const parsed = parseProgress(stored);
  if (parsed.status === "newer") {
    // The newer version may go on writing. That does not reset this tab.
    return memory?.status === "newer"
      ? memory
      : { progress: emptyProgress(), status: "newer" };
  }
  lastRawIsDamaged = parsed.damaged;
  return { progress: parsed.progress, status: "saved" };
}
