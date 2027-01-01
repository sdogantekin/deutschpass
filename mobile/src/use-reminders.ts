import { useFocusEffect, useNavigationContainerRef } from "expo-router";
import { useCallback, useEffect, useEffectEvent, useRef } from "react";
import { AccessibilityInfo, AppState } from "react-native";
import { isPracticed } from "../../src/b1/daily";
import { useLanguage } from "../../src/i18n";
import { useOpenInTab } from "./open";
import {
  askAfterPractice,
  clearOldReminders,
  onReminderTap,
  planReminders,
  rememberLearner,
} from "./reminder";
import { useLearner } from "./use-learner";

const LOOK_MS = 1500; // time to see the result before the system asks
const LISTEN_MS = 6000; // the same with a screen reader, which reads it first

/** Keeps the reminders up to date. Only for the top layout, which is always there. */
export function useReminders(): void {
  const language = useLanguage();
  const { progress, today } = useLearner();
  const isDone = isPracticed(progress, today);
  const openInTab = useOpenInTab();
  const navigation = useNavigationContainerRef();

  useEffect(() => rememberLearner(progress, language), [progress, language]);

  // A backup can change "isDone" too.
  useEffect(() => void planReminders(), [language, today, isDone]);

  // Also after a visit to the settings of the phone, or a trip to another time zone.
  useEffect(() => {
    void clearOldReminders();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      void clearOldReminders();
      void planReminders();
    });
    return () => subscription.remove();
  }, []);

  const goHome = useEffectEvent(() => {
    if (navigation.isReady()) openInTab("/"); // else the app is just starting, on Home
  });
  useEffect(() => onReminderTap(() => goHome()), []);
}

/** For a screen that shows a result: the system may ask, if the user stays for a moment. */
export function useReminderQuestion(): void {
  useFocusEffect(useCallback(() => afterALook(() => void askAfterPractice()), []));
}

/**
 * The same for the tabs, but only when the user comes back to them, not at the start, and
 * not if the user goes on to another tab or screen.
 */
export function useReminderQuestionOnReturn(): void {
  const navigation = useNavigationContainerRef();
  const wasAway = useRef(false);
  useFocusEffect(
    useCallback(() => {
      const screen = () => (navigation.getCurrentRoute() as { key: string } | undefined)?.key;
      const first = screen();
      const ask = () => {
        if (screen() === first) void askAfterPractice();
      };
      const stop = wasAway.current ? afterALook(ask) : undefined;
      return () => {
        wasAway.current = true;
        stop?.();
      };
    }, [navigation]),
  );
}

/** Calls "ask" if the user stays for a moment. It returns how to stop it. */
export function afterALook(ask: () => void): () => void {
  let isOver = false;
  let timeout: ReturnType<typeof setTimeout> | undefined;

  void AccessibilityInfo.isScreenReaderEnabled()
    .catch(() => false)
    .then((isReading) => {
      if (isOver) return;
      timeout = setTimeout(ask, isReading ? LISTEN_MS : LOOK_MS);
    });
  return () => {
    isOver = true;
    clearTimeout(timeout);
  };
}
