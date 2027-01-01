// The progress on the phone, under the same keys as on the site (D76). A write returns
// only after the change is in the database, so closing the app loses nothing.

import Storage from "expo-sqlite/kv-store";

const KEY = "deutschpass.progress";
const BACKUP_KEY = "deutschpass.progress.backup";

/** Returns null if nothing is stored, and undefined if the database does not work. */
export function readStored(): string | null | undefined {
  try {
    return Storage.getItemSync(KEY);
  } catch {
    return undefined;
  }
}

/** Returns false if writing failed. The stored progress is then unchanged. */
export function writeStored(raw: string, backup: string | null): boolean {
  try {
    if (backup !== null) Storage.setItemSync(BACKUP_KEY, backup);
    Storage.setItemSync(KEY, raw);
    return true;
  } catch {
    return false;
  }
}

/** An app has no other tabs. */
export const onOtherTabChange: (listener: () => void) => void = () => {};
