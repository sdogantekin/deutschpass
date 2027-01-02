import { Stack } from "expo-router";
import { useEffect } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { findDeck } from "../../src/b1/decks";
import { closeOutdatedPracticeSession } from "../../src/citizenship/practice-session";
import { useExamExpiry } from "../../src/citizenship/use-exam-expiry";
import { useLanguage, useT } from "../../src/i18n";
import { useProgress } from "../../src/progress";
import { SystemBar } from "../src/components/system-bar";
import { useHeaderOptions } from "../src/header-options";
import { markExam } from "../src/reminder";
import { useOpenDay } from "../src/streak-moment";
import { useRatingQuestion } from "../src/use-rating";
import { useReminders } from "../src/use-reminders";
import { LetterRuler } from "../src/word-width";

// Since iOS 26, a swipe to the right goes back from anywhere on the screen. On a card it means
// "Yes", and it moves the bar of a recording, so there only the edge of the screen goes back.
const BACK_FROM_EDGE = { fullScreenGestureEnabled: false };

export default function RootLayout() {
  const t = useT();
  const language = useLanguage();
  const state = useProgress()?.progress.state;
  useExamExpiry(markExam);
  useReminders();
  useRatingQuestion();
  useOpenDay();

  // Here, because the state can change on several screens, and they stay alive.
  useEffect(() => {
    if (state !== undefined) closeOutdatedPracticeSession(state);
  }, [state]);

  return (
    <GestureHandlerRootView style={styles.app}>
      <SystemBar />
      <LetterRuler />
      <Stack screenOptions={useHeaderOptions()}>
        {/* The title is read out with the back button of the next screen. */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: t("appName") }} />
        <Stack.Screen name="practice" options={{ title: t("pages.practice.heading") }} />
        <Stack.Screen name="practice-choice" options={{ title: t("app.practice.detailed") }} />
        <Stack.Screen name="study" options={{ title: t("app.studyTitle") }} />
        <Stack.Screen name="exam" options={{ title: t("pages.exam.heading") }} />
        <Stack.Screen
          name="mixed"
          options={{ ...BACK_FROM_EDGE, title: t("pages.mixed.heading") }}
        />
        <Stack.Screen name="game" options={{ title: t("pages.game.heading") }} />
        <Stack.Screen
          name="cards/[deckId]"
          options={({ route }) => ({
            ...BACK_FROM_EDGE,
            title: findDeck((route.params as { deckId: string }).deckId)?.title[language],
          })}
        />
        <Stack.Screen name="lesson/[slug]/index" options={{ title: t("pages.tips.heading") }} />
        <Stack.Screen name="lesson/[slug]/questions" options={{ title: t("pages.tips.heading") }} />
        <Stack.Screen
          name="text/[slug]"
          options={{ ...BACK_FROM_EDGE, title: t("pages.texts.heading") }}
        />
        <Stack.Screen name="about" options={{ title: t("pages.about.heading") }} />
        <Stack.Screen name="imprint" options={{ title: t("app.imprint.heading") }} />
        <Stack.Screen name="privacy" options={{ title: t("app.privacy.heading") }} />
      </Stack>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1 },
});
