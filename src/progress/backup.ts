import { DURATION_MS, GENERAL_COUNT, STATE_COUNT } from "../citizenship/exam";
import { addDays, isDay, localDay } from "../lib/day";
import { parseProgress, type ExamAttempt, type Progress } from "./progress";

// The backup file (D72): { format, savedAt, progress }.

const FORMAT = "deutschpass-progress";
const EXAM_SIZE = GENERAL_COUNT + STATE_COUNT;
const MAX_COUNT = 100_000;
const MAX_ENTRIES = 1000; // far more than there are lessons or questions
const SLUG = /^[a-z0-9-]{1,100}$/;
const MAX_DAYS_UNTIL_DUE = 31; // the longest pause between two repeats is 30 days

/** Check the size of a file before reading it. */
export const MAX_BACKUP_BYTES = 2 * 1024 * 1024;

export type ReadBackup =
  | { status: "ok"; progress: Progress; savedAt: string }
  | { status: "invalid" }
  | { status: "newer" };

export function backupName(today: string): string {
  return `deutschpass-${today}.json`;
}

/** Without the running exam, because its time would be over later. */
export function toBackup(progress: Progress, today: string): string {
  return JSON.stringify({
    format: FORMAT,
    savedAt: today,
    progress: { ...progress, exam: null },
  });
}

/** Never throws. Strict: one wrong value makes the whole file invalid. */
export function readBackup(text: string, now: number): ReadBackup {
  let file: { format?: unknown; savedAt?: unknown; progress?: unknown } | null;
  try {
    file = JSON.parse(text);
  } catch {
    return { status: "invalid" };
  }
  if (file?.format !== FORMAT) return { status: "invalid" };

  const parsed = parseProgress(JSON.stringify(file.progress ?? null));
  if (parsed.status === "newer") return { status: "newer" };

  const { savedAt } = file;
  if (parsed.damaged || !isDay(savedAt) || !isPossible(parsed.progress)) {
    return { status: "invalid" };
  }
  const today = localDay(now);
  return {
    status: "ok",
    progress: { ...withoutFuture(parsed.progress, today, now), exam: null },
    savedAt: savedAt > today ? today : savedAt,
  };
}

/**
 * If the clock of a device was wrong once, the app itself has saved days in the
 * future. Such a file must load too, so they become today.
 */
function withoutFuture(progress: Progress, today: string, now: number): Progress {
  const { attempts, cards, cardDay, tips } = progress;
  const lastDue = addDays(today, MAX_DAYS_UNTIL_DUE);
  const notAfterToday = (day: string) => (day > today ? today : day);

  const cardsByDay: Progress["cardsByDay"] = {};
  for (const [savedDay, number] of Object.entries(progress.cardsByDay)) {
    const day = notAfterToday(savedDay);
    cardsByDay[day] = Math.max(cardsByDay[day] ?? 0, number);
  }

  return {
    ...progress,
    // The start is the identity of an exam, so two of them must not get the same.
    attempts: attempts.map((attempt, index) =>
      attempt.startedAt > now
        ? { ...attempt, startedAt: now - (attempts.length - 1 - index) }
        : attempt,
    ),
    cards: mapValues(cards, (card) => (card.due > lastDue ? { ...card, due: today } : card)),
    cardDay: cardDay && { ...cardDay, day: notAfterToday(cardDay.day) },
    cardsByDay,
    tips: mapValues(tips, notAfterToday),
  };
}

function mapValues<T>(object: Record<string, T>, change: (value: T) => T): Record<string, T> {
  return Object.fromEntries(Object.entries(object).map(([key, value]) => [key, change(value)]));
}

/**
 * Finds values that the app never writes, and lists so long that they would slow
 * down every page. Not in `parseProgress`, where one odd exam would delete the
 * whole history of a user.
 */
function isPossible(progress: Progress): boolean {
  const { attempts, results, bookmarks, cardDay, cardsByDay, tips, study } = progress;
  const slugs = Object.keys(tips);
  const counts = [
    ...Object.values(results).flatMap((result) => [
      result.correct,
      result.wrong,
      result.streak,
    ]),
    ...Object.values(cardsByDay),
    study.positions.general,
    study.positions.state,
    cardDay?.newCards ?? 0,
    cardDay?.streak ?? 0,
  ];

  return (
    attempts.every(isPossibleExam) &&
    slugs.length <= MAX_ENTRIES &&
    slugs.every((slug) => SLUG.test(slug)) &&
    bookmarks.length <= MAX_ENTRIES &&
    counts.every((count) => count <= MAX_COUNT)
  );
}

function isPossibleExam({
  questionIds,
  answers,
  score,
  durationSec,
}: ExamAttempt): boolean {
  return (
    questionIds.length === EXAM_SIZE &&
    new Set(questionIds).size === EXAM_SIZE &&
    score <= answers.filter((answer) => answer !== null).length &&
    Number.isInteger(durationSec) &&
    durationSec >= 0 &&
    durationSec <= DURATION_MS / 1000
  );
}
