import type { Ref } from "react";
import { StyleSheet, View } from "react-native";
import { isPassed } from "../../../src/citizenship/exam";
import { useLanguage, useT } from "../../../src/i18n";
import { formatDate, formatTime } from "../../../src/lib/format-time";
import type { ExamAttempt } from "../../../src/progress";
import { useTheme } from "../theme";
import { BoxHeading } from "./box-heading";
import { Text } from "./text";

/** All attempts, the newest first. */
export function ExamHistory({
  attempts,
  headingRef,
}: {
  attempts: ExamAttempt[];
  headingRef: Ref<View>;
}) {
  const t = useT();
  const language = useLanguage();
  const { ink, muted, line } = useTheme();

  return (
    <View>
      <BoxHeading ref={headingRef}>{t("pages.results.history")}</BoxHeading>
      <View style={[styles.list, { borderColor: line }]}>
        {[...attempts].reverse().map(({ startedAt, score, questionIds, durationSec }) => (
          <View key={startedAt} accessible style={[styles.attempt, { borderColor: line }]}>
            <Text style={[styles.text, { color: muted }]}>{formatDate(startedAt, language)}</Text>
            <Text style={[styles.text, { color: ink }]}>
              <Text style={styles.bold}>
                {t(isPassed(score) ? "pages.results.passed" : "pages.results.failedShort")}
              </Text>
              {`: ${t("pages.results.score", { score, total: questionIds.length })}`}
            </Text>
            <Text style={[styles.text, { color: ink }]}>
              {`${t("pages.results.duration")}: ${formatTime(durationSec)}`}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { marginTop: 12, borderTopWidth: 1 },
  attempt: { gap: 2, paddingVertical: 12, borderBottomWidth: 1 },
  text: { fontSize: 16, lineHeight: 24 },
  bold: { fontWeight: "700" },
});
