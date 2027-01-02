import { getDocumentAsync } from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import { shareAsync } from "expo-sharing";
import type { Progress } from "../../src/progress";
import {
  backupName,
  MAX_BACKUP_BYTES,
  readBackup,
  toBackup,
  type ReadBackup,
} from "../../src/progress/backup";

/**
 * Opens the share sheet with the backup, where a phone offers to save it. False if that
 * failed. The phone does not tell if the user saved the file or only closed the sheet.
 */
export async function shareBackup(progress: Progress, today: string): Promise<boolean> {
  try {
    const file = new File(Paths.cache, backupName(today));
    file.write(toBackup(progress, today));
    await shareAsync(file.uri, { mimeType: "application/json", UTI: "public.json" });
    return true;
  } catch {
    return false;
  }
}

/** Lets the user choose a file. Null if the user chose none. */
export async function pickBackup(): Promise<ReadBackup | null> {
  try {
    // All types, because some Android apps do not know that a backup is JSON.
    const picked = await getDocumentAsync({ type: "*/*" });
    if (picked.canceled) return null;
    const copy = new File(picked.assets[0].uri);
    try {
      if (copy.size > MAX_BACKUP_BYTES) return { status: "invalid" };
      return readBackup(await copy.text(), Date.now());
    } finally {
      copy.delete();
    }
  } catch {
    return { status: "invalid" }; // the file could not be read
  }
}
