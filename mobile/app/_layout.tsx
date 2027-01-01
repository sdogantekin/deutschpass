import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { closeOutdatedPracticeSession } from "../../src/citizenship/practice-session";
import { useExamExpiry } from "../../src/citizenship/use-exam-expiry";
import { useT } from "../../src/i18n";
import { useProgress } from "../../src/progress";
import { useHeaderOptions } from "../src/header-options";

export default function RootLayout() {
  const t = useT();
  const state = useProgress()?.progress.state;
  useExamExpiry();

  // Here, because the state can change on several screens, and they stay alive.
  useEffect(() => {
    if (state !== undefined) closeOutdatedPracticeSession(state);
  }, [state]);

  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={useHeaderOptions()}>
        {/* The title is read out with the back button of the next screen. */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: t("appName") }} />
        <Stack.Screen name="practice" options={{ title: t("pages.practice.heading") }} />
        <Stack.Screen name="study" options={{ title: t("pages.study.heading") }} />
        <Stack.Screen name="exam" options={{ title: t("pages.exam.heading") }} />
      </Stack>
    </>
  );
}
