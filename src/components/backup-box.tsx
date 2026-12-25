import { useLayoutEffect, useRef, useState, type ChangeEvent, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { useLocation } from "react-router";
import { track } from "../analytics";
import { deckStats } from "../b1/stats";
import { countAnswered } from "../citizenship/stats";
import { CARD_IDS } from "../content-facts";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { changeAndFocus } from "../lib/change-and-focus";
import { isFirstClick } from "../lib/double-click";
import { useToday } from "../lib/use-today";
import { updateProgress, useProgress, type Progress } from "../progress";
import { backupName, MAX_BACKUP_BYTES, readBackup, toBackup } from "../progress/backup";
import { isReturning } from "../progress/progress";
import { ConfirmDialog, openConfirmDialog } from "./confirm-dialog";
import { ProgressBox } from "./progress-box";

type Backup = { progress: Progress; savedAt: string };
type Loading = { before: Progress; after: Progress };

const BUTTON = "min-h-12 rounded-xl border-2 border-link px-4 py-2 font-bold text-link";

/**
 * Saves the progress as a file and loads it again (D72). Stays on the page when
 * loading turns the empty page into the full one, so that "Undo" stays too.
 */
export function BackupBox() {
  const t = useT();
  const snapshot = useProgress();
  const today = useToday();
  const latest = useRef(snapshot);
  const isSaving = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const changed = useRef<HTMLParagraphElement>(null);
  const [result, setResult] = useState<"created" | "invalid" | "newer" | null>(null);
  const [backup, setBackup] = useState<Backup | null>(null); // for the question
  // The progress before and right after loading, only in memory. "undone": it is back.
  const [loading, setLoading] = useState<Loading | "undone" | null>(null);
  const isUndoFocused = useRef(false);
  // Only until something else changes the progress, so that undo never drops later work.
  const undoable =
    loading && loading !== "undone" && loading.after === snapshot?.progress ? loading : null;
  const canUndo = undoable !== null;

  useLayoutEffect(() => {
    latest.current = snapshot;
  });

  // The box is the last one on the page, so the message can appear below the screen.
  useLayoutEffect(() => {
    if (result) status.current?.scrollIntoView({ block: "nearest" });
  }, [result]);

  // React sends no blur event when it removes the button.
  useLayoutEffect(() => {
    if (canUndo || !isUndoFocused.current) return;
    isUndoFocused.current = false;
    changed.current?.focus({ preventScroll: true });
  }, [canUndo]);

  // The notice at the top of the page says what to do.
  if (snapshot?.status === "newer") return null;

  const own = snapshot && today && isReturning(snapshot.progress) ? snapshot.progress : null;

  function clearMessages() {
    setResult(null); // so that the same message is announced again
    if (loading === "undone") setLoading(null);
  }

  async function save(event: MouseEvent) {
    if (!isFirstClick(event) || isSaving.current || !own || !today) return;
    clearMessages();
    const file = new File([toBackup(own, today)], backupName(today), {
      type: "application/json",
    });
    // A second share would fail, and then also start a download.
    isSaving.current = true;
    try {
      if (!(await shareOrDownload(file))) return;
    } finally {
      isSaving.current = false;
    }
    track("progress_exported", {});
    setResult("created");
  }

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    clearMessages();
    const read = await readFile(file);
    event.target.value = ""; // so that the same file can be chosen again
    if (read.status !== "ok") {
      setResult(read.status);
    } else if (latest.current && isReturning(latest.current.progress)) {
      flushSync(() => setBackup(read));
      openConfirmDialog(dialog);
    } else {
      load(read.progress);
    }
  }

  function load(progress: Progress) {
    if (replaceProgress(progress)) track("progress_imported", {});
  }

  /** The exam that is running here stays. Returns false if it could not be saved. */
  function replaceProgress(progress: Progress, undo?: Loading): boolean {
    changeAndFocus(
      () => {
        updateProgress((current) => {
          // Another tab may have changed it a moment ago.
          if (undo && current !== undo.after) return current;
          const after = { ...progress, exam: current.exam };
          setLoading(undo ? "undone" : { before: current, after });
          return after;
        });
        setResult(null);
      },
      changed,
      "nearest",
    );
    const isSaved = latest.current?.status === "saved";
    // The notice about that is at the top.
    if (!isSaved) window.scrollTo(0, 0);
    return isSaved;
  }

  const messages = (
    <>
      <p ref={status} role="status" className={result ? "mt-3 wrap-anywhere" : ""}>
        {result &&
          (result === "created"
            ? t("pages.progress.backup.created", { name: backupName(today ?? "") })
            : t(`pages.progress.backup.${result}`))}
      </p>
      {loading && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4">
          {snapshot?.status === "saved" && (
            <p ref={changed} tabIndex={-1} className="outline-none">
              {t(`pages.progress.backup.${loading === "undone" ? "undone" : "loaded"}`)}
            </p>
          )}
          {undoable && (
            <button
              type="button"
              onClick={(event) => isFirstClick(event) && replaceProgress(undoable.before, undoable)}
              onFocus={() => (isUndoFocused.current = true)}
              onBlur={() => (isUndoFocused.current = false)}
              className="min-h-11 font-bold text-link underline underline-offset-4"
            >
              {t("pages.progress.backup.undo")}
            </button>
          )}
        </div>
      )}
    </>
  );

  return (
    <>
      {own ? (
        <div className="mt-5">
          <ProgressBox>
            <h2 className="text-xl font-bold">{t("pages.progress.backup.heading")}</h2>
            {/* Two equal columns, or one below the other. */}
            <div className="mt-3 grid max-w-lg grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-3">
              <button type="button" onClick={save} className={BUTTON}>
                {t("pages.progress.backup.save")}
              </button>
              <button type="button" onClick={() => input.current?.click()} className={BUTTON}>
                {t("pages.progress.backup.load")}
              </button>
            </div>
            {messages}
          </ProgressBox>
        </div>
      ) : (
        // Also the prerendered page, where returning users must not see it.
        <div className={`mt-3 ${snapshot ? "" : "in-data-saved:hidden"}`}>
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="min-h-11 text-link underline underline-offset-4"
          >
            {t("pages.progress.backup.loadFirst")}
          </button>
          {messages}
        </div>
      )}
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        onChange={choose}
        className="hidden"
      />
      {own && backup && today && (
        <ConfirmDialog
          ref={dialog}
          heading={t("pages.progress.backup.question")}
          backLabel={t("pages.progress.backup.keep")}
          confirmLabel={t("pages.progress.backup.replace")}
          onConfirm={() => {
            dialog.current?.close();
            load(backup.progress);
          }}
        >
          <Comparison own={own} backup={backup} today={today} />
        </ConfirmDialog>
      )}
    </>
  );
}

function Comparison({
  own,
  backup,
  today,
}: {
  own: Progress;
  backup: Backup;
  today: string;
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const day = new Intl.DateTimeFormat(language === "en" ? "en-GB" : language, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(backup.savedAt));

  return (
    // Side by side, or one below the other with large text.
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-3">
      <Side
        name={t("pages.progress.backup.here")}
        day={t("pages.progress.backup.now")}
        progress={own}
        today={today}
      />
      <Side
        name={t("pages.progress.backup.inFile")}
        day={day}
        progress={backup.progress}
        today={today}
      />
    </div>
  );
}

/** The same numbers as in the boxes of "My progress". */
function Side({
  name,
  day,
  progress,
  today,
}: {
  name: string;
  day: string;
  progress: Progress;
  today: string;
}) {
  const t = useT();
  const { known, learning } = deckStats(CARD_IDS, progress.cards, today);
  const numbers = {
    words: known + learning,
    answered: countAnswered(progress),
    exams: progress.attempts.length,
  };

  return (
    <div className="rounded-xl border-2 border-line bg-card p-3">
      <h3 className="font-bold">{name}</h3>
      <p className="text-muted">{day}</p>
      <ul className="mt-2">
        {(["words", "answered", "exams"] as const).map((key) => (
          <li key={key}>
            <span className="text-xl font-bold tabular-nums">{numbers[key]}</span>{" "}
            {t(`pages.progress.backup.${key}`, { count: numbers[key] })}
          </li>
        ))}
      </ul>
    </div>
  );
}

async function readFile(file: File): Promise<ReturnType<typeof readBackup>> {
  if (file.size > MAX_BACKUP_BYTES) return { status: "invalid" };
  try {
    return readBackup(await file.text(), Date.now());
  } catch {
    return { status: "invalid" }; // the file could not be read
  }
}

/** On phones the share sheet, where an iPhone offers "Save to Files". False if closed. */
async function shareOrDownload(file: File): Promise<boolean> {
  const data = { files: [file] };
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.(data)) {
    try {
      await navigator.share(data);
      return true;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return false;
    }
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  // Late, because Safari asks before a download.
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  return true;
}
