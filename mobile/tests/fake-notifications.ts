import type * as Notifications from "expo-notifications";

// Instead of expo-notifications, which needs a phone. See jest.config.js.

type Trigger = { type: string; date: Date; channelId?: string };
type Request = { identifier: string; content: { title: string; body: string }; trigger: Trigger };

/** What the phone knows, and what it will answer. */
export const phone = {
  scheduled: [] as Request[],
  cancels: 0,
  loses: 0, // so many new reminders get lost
  shown: 0, // in the list of notifications
  status: "undetermined" as "undetermined" | "granted" | "denied",
  canAskAgain: true,
  answer: "granted" as "granted" | "denied",
  questions: 0,
  channels: new Map<string, { name: string; importance: number }>(),
  hadChannel: false, // at the last question
  isBroken: false,
  tapped: null as object | null,
  listeners: new Set<() => void>(),
  tap() {
    phone.tapped = {};
    phone.listeners.forEach((listener) => listener());
  },
  /** "2027-01-01 19:00", in the time zone of the phone. */
  times: () =>
    phone.scheduled.map(({ trigger }) => {
      const two = (number: number) => String(number).padStart(2, "0");
      const { date } = trigger;
      const day = [date.getFullYear(), two(date.getMonth() + 1), two(date.getDate())].join("-");
      return `${day} ${two(date.getHours())}:${two(date.getMinutes())}`;
    }),
  reset() {
    phone.scheduled = [];
    phone.cancels = 0;
    phone.loses = 0;
    phone.shown = 0;
    phone.status = "undetermined";
    phone.canAskAgain = true;
    phone.answer = "granted";
    phone.questions = 0;
    phone.channels.clear();
    phone.hadChannel = false;
    phone.isBroken = false;
    phone.tapped = null;
  },
};

/** Every call takes a moment, so that two plans at the same time would mix. */
async function takeAMoment() {
  await null;
  if (phone.isBroken) throw new Error("No notifications");
}

export const SchedulableTriggerInputTypes = { DATE: "date" };
export const AndroidImportance = { NONE: 2, DEFAULT: 5 };

export async function getPermissionsAsync() {
  await takeAMoment();
  return { status: phone.status, canAskAgain: phone.canAskAgain };
}

export async function requestPermissionsAsync() {
  await takeAMoment();
  phone.questions++;
  phone.hadChannel = phone.channels.size > 0;
  phone.status = phone.answer;
  if (phone.answer === "denied") phone.canAskAgain = false;
  return getPermissionsAsync();
}

const REMOVAL_MS = 50;

/** As on an iPhone: done later, and then also for a new one with the same identifier. */
function removeLater(identifiers: string[]) {
  setTimeout(() => {
    phone.scheduled = phone.scheduled.filter(({ identifier }) => !identifiers.includes(identifier));
  }, REMOVAL_MS);
}

export async function cancelScheduledNotificationAsync(identifier: string) {
  await takeAMoment();
  phone.cancels++;
  removeLater([identifier]);
}

/** Not used, because of this fault. Here so that the tests fail if somebody uses it again. */
export async function cancelAllScheduledNotificationsAsync() {
  await takeAMoment();
  removeLater(phone.scheduled.map(({ identifier }) => identifier));
}

export async function getAllScheduledNotificationsAsync() {
  await takeAMoment();
  return [...phone.scheduled];
}

export async function dismissAllNotificationsAsync() {
  await takeAMoment();
  phone.shown = 0;
}

// As on a phone: the same identifier replaces the old one.
export async function scheduleNotificationAsync(request: Request) {
  await takeAMoment();
  if (phone.loses > 0) {
    phone.loses--;
    return request.identifier;
  }
  phone.scheduled = [
    ...phone.scheduled.filter(({ identifier }) => identifier !== request.identifier),
    request,
  ];
  return request.identifier;
}

export async function setNotificationChannelAsync(
  id: string,
  { name, importance }: { name: string; importance: number },
) {
  await takeAMoment();
  // Only the name of a channel can change later.
  phone.channels.set(id, { name, importance: phone.channels.get(id)?.importance ?? importance });
}

export async function getNotificationChannelAsync(id: string) {
  await takeAMoment();
  return phone.channels.get(id) ?? null;
}

export function addNotificationResponseReceivedListener(listener: () => void) {
  if (phone.isBroken) throw new Error("No notifications");
  phone.listeners.add(listener);
  return { remove: () => phone.listeners.delete(listener) };
}

export const clearLastNotificationResponse = () => void (phone.tapped = null);

// The names must be those of the package.
({
  getPermissionsAsync,
  requestPermissionsAsync,
  cancelScheduledNotificationAsync,
  cancelAllScheduledNotificationsAsync,
  getAllScheduledNotificationsAsync,
  dismissAllNotificationsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  getNotificationChannelAsync,
  addNotificationResponseReceivedListener,
  clearLastNotificationResponse,
}) satisfies Partial<Record<keyof typeof Notifications, unknown>>;
