import { router } from "expo-router";
import type { Ref } from "react";
import { StyleSheet, View } from "react-native";
import { summaryOf, type PracticeSession } from "../../../src/citizenship/practice-session";
import type { Question } from "../../../src/citizenship/question";
import { useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { useTheme } from "../theme";
import { Button } from "./button";
import { Screen } from "./screen";
import { Text, WholeWords } from "./text";

const ROWS = ["correct", "wrong", "unanswered"] as const;

export function PracticeSummary({
  catalog,
  session,
  headingRef,
  onRestart,
}: {
  catalog: Question[];
  session: PracticeSession;
  headingRef: Ref<View>;
  onRestart: () => void;
}) {
  const t = useT();
  const { ink } = useTheme();
  const summary = summaryOf(session, catalog);

  return (
    <Screen
      bar={
        <Button kind="main" onPress={onRestart}>
          {t("pages.practice.restart")}
        </Button>
      }
    >
      <Text ref={headingRef} role="heading" style={[styles.heading, { color: ink }]}>
        {t("pages.practice.summary.heading")}
      </Text>
      <View style={styles.rows}>
        {ROWS.map((row) => (
          // With large text, a value moves below its label.
          <View key={row} accessible style={styles.row}>
            <WholeWords inset={32} style={[styles.text, { color: ink }]}>
              {t(`pages.practice.summary.${row}`)}
            </WholeWords>
            <Text style={[styles.text, styles.value, { color: ink }]}>{summary[row]}</Text>
          </View>
        ))}
      </View>
      {/* Review belongs to the tab, so this screen closes and review opens there. */}
      <Button
        onPress={() => firstTap(() => router.dismissTo("/test/review", { withAnchor: true }))}
      >
        {t("pages.review.heading")}
      </Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 20, lineHeight: 28, fontWeight: "700" },
  rows: { gap: 8 },
  row: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: 16 },
  text: { fontSize: 16, lineHeight: 24 },
  value: { fontWeight: "700" },
});
