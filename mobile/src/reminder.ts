// The daily reminder (P27). The phone makes it, there is no server. The only file that
// uses expo-notifications. Nothing here throws: a fault only means no reminder.

import Constants, { ExecutionEnvironment } from "expo-constants";
import * as Notifications from "expo-notifications";
import Storage from "expo-sqlite/kv-store";
import { useSyncExternalStore } from "react";
import { AppState, Linking, Platform } from "react-native";
import { isPracticed } from "../../src/b1/daily";
import { getT } from "../../src/i18n";
import type { Language } from "../../src/i18n/language";
import { localDay } from "../../src/lib/day";
import { createStore } from "../../src/lib/store";
import type { ExamAttempt, Progress } from "../../src/progress";
import { endGoodMoment } from "./rating";
import { reminderDays, reminderTime } from "./reminder-days";

const KEY = "deutschpass.reminder"; // not part of the progress, so not in a backup
const CHANNEL = "reminder";
const ID = "reminder-"; // and the day
const CHECKS = 10;
const CHECK_MS = 200;

type Saved = {
  isOn: boolean; // the wish of the user
  isAsked: boolean; // the system has asked for permission, or was asked to
  // The last day with a practiced question, an exam, a lesson, or a word game. The progress
  // knows no day for most of them, and the streak does not count them.
  practicedOn: string | null;
};

// "forbidden": only the user can change it, in the settings of the phone.
type Permission = "granted" | "open" | "forbidden";

const store = createStore<Saved & { permission: Permission }>({ ...readSaved(), permission: "open" });

// What the next plan needs. Set by useReminders.
let learner: { progress: Progress; language: Language } | null = null;

/** "on": a reminder comes. "off" also as long as the system was not asked. */
export function useReminderStatus(): "on" | "off" | "forbidden" {
  return useSyncExternalStore(store.subscribe, () => {
    const { isOn, isAsked, permission } = store.get();
    if (permission === "forbidden") return "forbidden";
    return isOn && isAsked && permission === "granted" ? "on" : "off";
  });
}

export function rememberLearner(progress: Progress, language: Language): void {
  learner = { progress, language };
}

/** Replaces all reminders by those for the next days. */
export function planReminders(): Promise<void> {
  return inTurn(plan);
}

/** Call it where the user practices, so that a loaded backup does not count. */
export function markPractice(at = Date.now()): void {
  const today = localDay(Date.now());
  if (localDay(at) !== today || store.get().practicedOn === today) return;
  save({ practicedOn: today });
  void planReminders();
}

/** An exam can end by time while the app is closed, so its own end counts. */
export function markExam({ startedAt, durationSec }: ExamAttempt): void {
  markPractice(startedAt + durationSec * 1000);
}

/** Takes the reminders of the last days out of the list of the phone. */
export function clearOldReminders(): Promise<void> {
  return inTurn(() => Notifications.dismissAllNotificationsAsync());
}

/** Turning it on asks the system, or opens its settings if it no longer asks. */
export function setReminder(isOn: boolean): Promise<void> {
  save({ isOn });
  return inTurn(async () => {
    if (isOn) await getPermission();
    await plan();
  });
}

/** Asks the system once in the life of the app, and only on a day with practice. */
export function askAfterPractice(): Promise<void> {
  return inTurn(async () => {
    if (!learner || store.get().isAsked || AppState.currentState !== "active") return;
    const { progress } = learner;
    const today = localDay(Date.now());
    const isDone = isPracticed(progress, today) || store.get().practicedOn === today;
    if (progress.exam || !isDone) return;
    await ask();
    await plan();
  });
}

/** Calls the listener after a tap on a reminder, but not for one that started the app. */
export function onReminderTap(listener: () => void): () => void {
  try {
    Notifications.clearLastNotificationResponse(); // the app starts on Home anyway
    const subscription = Notifications.addNotificationResponseReceivedListener(() => listener());
    return () => subscription.remove();
  } catch {
    return () => {};
  }
}

// One after the other, so that two plans never mix.
let last: Promise<void> = Promise.resolve();

function inTurn(work: () => Promise<void>): Promise<void> {
  last = last.then(work).catch(() => {});
  return last;
}

async function plan(): Promise<void> {
  const permission = await readPermission();
  if (permission !== store.get().permission) store.set({ ...store.get(), permission });

  const { isOn, isAsked, practicedOn } = store.get();
  const isComing = isOn && isAsked && permission === "granted";
  if (!learner) return;
  const { progress, language } = learner;
  if (isComing) await setChannel(language);
  const days = isComing ? reminderDays(progress, practicedOn, Date.now()) : [];
  for (const day of days) await schedule(day, language);

  const isWanted = (id: string) => days.some((day) => id === ID + day);
  for (const id of await readPlanned()) {
    if (!isWanted(id)) await Notifications.cancelScheduledNotificationAsync(id);
  }
  // An iPhone says "canceled" before it is done, and would then also remove a new reminder
  // for that day. So the next plan waits until they are gone. Never cancel all at once.
  for (let check = 0; check < CHECKS; check++) {
    const planned = await readPlanned();
    const missing = days.filter((day) => !planned.includes(ID + day));
    if (missing.length === 0 && planned.every(isWanted)) return;
    for (const day of missing) await schedule(day, language);
    await new Promise((resolve) => setTimeout(resolve, CHECK_MS));
  }
}

async function readPlanned(): Promise<string[]> {
  const requests = await Notifications.getAllScheduledNotificationsAsync();
  return requests.map(({ identifier }) => identifier);
}

/** Replaces the one of the same day. */
async function schedule(day: string, language: Language): Promise<void> {
  const date = reminderTime(day);
  if (date.getTime() <= Date.now()) return; // 19:00 came while planning
  const t = getT(language);
  await Notifications.scheduleNotificationAsync({
    identifier: ID + day,
    content: { title: t("app.reminder.title"), body: t("app.reminder.body") },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date,
      channelId: CHANNEL,
    },
  });
}

async function readPermission(): Promise<Permission> {
  // Not "granted": Android says so even if the notifications of the app are turned off.
  const { status, canAskAgain } = await Notifications.getPermissionsAsync();
  if (status === "granted") {
    if (Platform.OS !== "android") return "granted";
    const channel = await Notifications.getNotificationChannelAsync(CHANNEL);
    return channel?.importance === Notifications.AndroidImportance.NONE ? "forbidden" : "granted";
  }
  // "undetermined": a new phone with the saved data of the old one. Before the question,
  // Android already says "denied".
  const isNew = !store.get().isAsked || status === "undetermined";
  return isNew && canAskAgain ? "open" : "forbidden";
}

async function getPermission(): Promise<void> {
  const permission = await readPermission();
  if (permission === "granted") save({ isAsked: true });
  else if (permission === "open") await ask();
  else await openSettings();
}

/** On Android directly the page for the notifications of the app. */
async function openSettings(): Promise<void> {
  const name = Constants.expoConfig?.android?.package;
  const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
  if (Platform.OS === "android" && name && !isExpoGo) {
    try {
      return await Linking.sendIntent("android.settings.APP_NOTIFICATION_SETTINGS", [
        { key: "android.provider.extra.APP_PACKAGE", value: name },
      ]);
    } catch {
      // Not on this phone.
    }
  }
  await Linking.openSettings();
}

async function ask(): Promise<void> {
  endGoodMoment(); // one question at a time
  save({ isAsked: true }); // first, so that no fault leads to a second question
  if (learner) await setChannel(learner.language); // Android 13 asks only if there is one
  await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true, allowBadge: false },
    android: {},
  });
}

/** Also gives it the name in another language. */
async function setChannel(language: Language): Promise<void> {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: getT(language)("app.reminder.channel"),
    importance: Notifications.AndroidImportance.DEFAULT,
    showBadge: false,
  });
}

function save(change: Partial<Saved>): void {
  const { permission, ...saved } = { ...store.get(), ...change };
  store.set({ ...saved, permission });
  try {
    Storage.setItemSync(KEY, JSON.stringify(saved));
  } catch {
    // It still counts until the app closes.
  }
}

function readSaved(): Saved {
  try {
    const saved = JSON.parse(Storage.getItemSync(KEY) ?? "{}") as Partial<Saved>;
    return {
      isOn: saved.isOn !== false,
      isAsked: saved.isAsked === true,
      practicedOn: saved.practicedOn ?? null,
    };
  } catch {
    // Not known, so rather no second question.
    return { isOn: true, isAsked: true, practicedOn: null };
  }
}
