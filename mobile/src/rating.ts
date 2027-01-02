// The rating window of the stores (D79). The only file that uses expo-store-review. Nothing
// here throws: a fault only means no window.

import Storage from "expo-sqlite/kv-store";
import * as StoreReview from "expo-store-review";
import { AppState } from "react-native";
import { isPassed } from "../../src/citizenship/exam";
import { addDays, isDay, localDay } from "../../src/lib/day";
import type { ExamAttempt, Progress } from "../../src/progress";

const KEY = "deutschpass.rating"; // the day of the last window. Not part of the progress.
const MIN_DAYS = 3; // with practice
const PAUSE_DAYS = 120;

/** The streak that is a good moment. */
export const GOOD_STREAK = 7;

// In memory: when something good was shown, until the window comes or cannot come.
let goodMoment: number | null = null;
let shownExam = 0; // "startedAt", so that the same result is not a new good moment

export const startGoodMoment = (): void => void (goodMoment = Date.now());
export const endGoodMoment = (): void => void (goodMoment = null);
export const isGoodMoment = (): boolean => goodMoment !== null;

const endOf = ({ startedAt, durationSec }: ExamAttempt) => startedAt + durationSec * 1000;

/** Call it when the user sees the result of an exam. An old one counts for nothing. */
export function markExamShown(attempt: ExamAttempt): void {
  if (attempt.startedAt === shownExam) return;
  shownExam = attempt.startedAt;
  const isNew = localDay(endOf(attempt)) === localDay(Date.now());
  if (isNew && isPassed(attempt.score)) startGoodMoment();
}

/** Call it after a good moment, when the user is not busy. The stores do not say what happened. */
export async function askForRating(progress: Progress): Promise<void> {
  const moment = goodMoment;
  endGoodMoment();
  if (moment === null || !canAsk(progress, moment)) return;
  try {
    if (!isPauseOver() || !(await StoreReview.isAvailableAsync())) return;
    saveToday(); // first, so that no fault leads to a second window
    await StoreReview.requestReview();
  } catch {
    // No window then.
  }
}

function canAsk(progress: Progress, moment: number): boolean {
  const { attempts, exam, cardsByDay, tips } = progress;
  const today = localDay(Date.now());
  if (AppState.currentState !== "active" || exam || localDay(moment) !== today) return false;
  const last = attempts.at(-1);
  if (last && !isPassed(last.score) && endOf(last) >= moment) return false;
  const days = new Set([
    ...Object.keys(cardsByDay),
    ...Object.values(tips),
    ...attempts.map((attempt) => localDay(endOf(attempt))),
  ]);
  return [...days].filter((day) => day <= today).length >= MIN_DAYS;
}

function isPauseOver(): boolean {
  const last = Storage.getItemSync(KEY);
  if (last === null) return true;
  const today = localDay(Date.now());
  if (isDay(last) && last <= today) return addDays(last, PAUSE_DAYS) <= today;
  saveToday(); // damaged, or the clock was ahead: the pause starts again
  return false;
}

const saveToday = () => Storage.setItemSync(KEY, localDay(Date.now()));
