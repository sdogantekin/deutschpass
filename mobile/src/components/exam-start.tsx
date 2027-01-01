import { router } from "expo-router";
import type { Ref } from "react";
import { StyleSheet, View } from "react-native";
import { useT } from "../../../src/i18n";
import type { Progress } from "../../../src/progress";
import { firstTap } from "../first-tap";
import { useTheme } from "../theme";
import { useTranslation } from "../use-translation";
import { BoxHeading } from "./box-heading";
import { Button, TextButton } from "./button";
import { Screen } from "./screen";
import { SideBySide } from "./side-by-side";
import { StateLine } from "./state-line";
import { Text } from "./text";

export function ExamStart({
  progress,
  headingRef,
  onStart,
}: {
  progress: Progress;
  headingRef: Ref<View>;
  onStart: () => void;
}) {
  const t = useT();
  const { ink } = useTheme();
  const { translateTo, toggleTranslation } = useTranslation();
  const facts = [
    t("pages.exam.facts.questions"),
    t("app.examTime"),
    t("pages.exam.facts.pass"),
    t("pages.exam.facts.result"),
    t("pages.exam.onlyGerman"),
  ];

  return (
    <Screen
      bar={
        <SideBySide>
          <Text style={[styles.text, { color: ink }]}>
            {t(progress.state ? "pages.exam.ready" : "pages.exam.noState")}
          </Text>
          {progress.state && (
            <Button kind="main" onPress={onStart}>
              {t("pages.exam.start")}
            </Button>
          )}
        </SideBySide>
      }
    >
      <View style={styles.facts}>
        <BoxHeading ref={headingRef}>{t("pages.exam.expect")}</BoxHeading>
        {facts.map((fact) => (
          <View key={fact} style={styles.fact}>
            <Text aria-hidden style={[styles.text, { color: ink }]}>
              {"\u2022"}
            </Text>
            <Text style={[styles.text, styles.factText, { color: ink }]}>{fact}</Text>
          </View>
        ))}
      </View>
      <TextButton onPress={toggleTranslation}>
        {t(translateTo ? "pages.exam.hideTranslation" : "pages.exam.showTranslation")}
      </TextButton>
      <StateLine />
      {progress.attempts.length > 0 && (
        // The results belong to the tab, so this screen closes.
        <TextButton
          onPress={() =>
            firstTap(() => router.dismissTo("/test/results", { withAnchor: true }))
          }
        >
          {t("pages.exam.history")}
        </TextButton>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  facts: { gap: 4 },
  fact: { flexDirection: "row", gap: 8 },
  factText: { flex: 1 },
  text: { fontSize: 16, lineHeight: 24 },
});
