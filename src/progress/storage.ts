// The only file that touches localStorage for progress (D21).

const KEY = "deutschpass.progress";
const BACKUP_KEY = "deutschpass.progress.backup";

/**
 * For the head of every page: marks the page before the first paint if there is
 * saved progress, so that the home page does not show the wrong view (D47).
 */
export const MARK_SAVED_PROGRESS = `try{if(localStorage.getItem("${KEY}"))document.documentElement.dataset.saved=""}catch{}`;

/** Returns null if nothing is stored, and undefined if storage is blocked. */
export function readStored(): string | null | undefined {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return undefined;
  }
}

/** Returns false if storage is blocked or full. The stored progress is then unchanged. */
export function writeStored(raw: string, backup: string | null): boolean {
  try {
    if (backup !== null) localStorage.setItem(BACKUP_KEY, backup);
    localStorage.setItem(KEY, raw);
    return true;
  } catch {
    return false;
  }
}

/** Calls the listener when another tab changes the progress or clears storage. */
export function onOtherTabChange(listener: () => void): void {
  window.addEventListener("storage", (event) => {
    if (event.key === KEY || event.key === null) listener();
  });
}
