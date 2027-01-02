import { useEffect, useEffectEvent } from "react";
import { AccessibilityInfo, StyleSheet, View } from "react-native";
import { minutesToAnnounce } from "../../../src/citizenship/exam";
import { useRemainingSeconds } from "../../../src/citizenship/use-remaining-seconds";
import { useT } from "../../../src/i18n";
import { formatTime } from "../../../src/lib/format-time";
import type { RunningExam } from "../../../src/progress";
import { useTheme } from "../theme";
import { Text } from "./text";

/** Only shows the time. The top layout ends the exam (D22). */
export function ExamTimer({ exam }: { exam: RunningExam }) {
  const t = useT();
  const { ink } = useTheme();
  const seconds = useRemainingSeconds(exam);
  const minutes = minutesToAnnounce(seconds);

  const announce = useEffectEvent((number: number) =>
    AccessibilityInfo.announceForAccessibilityWithOptions(
      t("pages.exam.minutesLeft", { number }),
      { queue: true },
    ),
  );
  useEffect(() => {
    if (minutes) announce(minutes);
  }, [minutes]);

  return (
    <View role="timer" accessible style={styles.timer}>
      <Text style={[styles.text, { color: ink }]}>{t("pages.exam.timeLeft")}:</Text>
      <Text style={[styles.time, { color: ink }]}>
        {seconds !== null && formatTime(seconds)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  timer: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 6 },
  text: { fontSize: 16, lineHeight: 24 },
  time: { fontSize: 18, lineHeight: 26, fontWeight: "700", fontVariant: ["tabular-nums"] },
});
