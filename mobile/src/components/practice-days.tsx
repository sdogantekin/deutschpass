import { StyleSheet, useWindowDimensions, View } from "react-native";
import { lastWeeks } from "../../../src/b1/daily";
import { useLanguage, useT } from "../../../src/i18n";
import { dayName } from "../day-name";
import { useTheme } from "../theme";
import { useLearner } from "../use-learner";
import { Box, IN_BOX } from "./box";
import { BoxHeading } from "./box-heading";
import { DaySign } from "./day-sign";
import { WholeWords } from "./text";

const GAP = 4;
const MAX_WIDTH = 320;
const MAX_SIGN = 32;

/** The practiced days of the last weeks. Nothing without a single day. */
export function PracticeDays() {
  const t = useT();
  const language = useLanguage();
  const { ink, muted } = useTheme();
  const { progress, today } = useLearner();
  const { width } = useWindowDimensions();
  const { days, practiced } = lastWeeks(progress, today);
  if (practiced.length === 0) return null;

  const count = t("pages.progress.practiced", { count: practiced.length });
  const spoken = t("pages.progress.daysSpoken", {
    days: practiced
      .map((day) => dayName(day, language, { day: "numeric", month: "long" }))
      .join(", "),
  });
  const dayWidth = Math.floor((Math.min(width - IN_BOX, MAX_WIDTH) + GAP) / 7) - GAP;

  return (
    <Box>
      <BoxHeading inset={IN_BOX}>{t("pages.progress.days")}</BoxHeading>
      <WholeWords
        inset={IN_BOX}
        aria-label={`${count}. ${spoken}`}
        style={[styles.text, { color: ink }]}
      >
        {count}
      </WholeWords>
      <View
        testID="practice-days"
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.days, { width: 7 * (dayWidth + GAP) - GAP }]}
      >
        {days.slice(0, 7).map((day) => (
          <View key={day} style={{ width: dayWidth }}>
            {/* Seven must fit beside each other. */}
            <WholeWords
              inset={width - dayWidth}
              isLarge
              numberOfLines={1}
              style={[styles.name, { color: muted }]}
            >
              {dayName(day, language, { weekday: "short" })}
            </WholeWords>
          </View>
        ))}
        {days.map((day) => (
          <View key={day} style={[styles.day, { width: dayWidth }]}>
            <DaySign
              sign={practiced.includes(day) ? "done" : day === today ? "today" : "open"}
              size={Math.min(dayWidth, MAX_SIGN)}
            />
          </View>
        ))}
      </View>
    </Box>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 16, lineHeight: 24 },
  days: { flexDirection: "row", flexWrap: "wrap", gap: GAP, marginTop: 8 },
  day: { alignItems: "center" },
  name: { fontSize: 14, lineHeight: 20, textAlign: "center" },
});
