import { StyleSheet, useWindowDimensions, View } from "react-native";
import type { SharedValue } from "react-native-reanimated";
import { isPracticed } from "../../../src/b1/daily";
import { useLanguage, useT } from "../../../src/i18n";
import { weekOf } from "../../../src/lib/day";
import { dayName } from "../day-name";
import { useTheme } from "../theme";
import { useLearner } from "../use-learner";
import { useTextWidth } from "../word-width";
import { DaySign, FillingDaySign } from "./day-sign";
import { Text } from "./text";

const AROUND = 32; // the edges of the screen
const GAP = 4;
const MAX_SIGN = 32;
const NAME_SIZE = 14;

/**
 * The days of this week. More than one row only with large text. "fill": for the mark of today,
 * see FillingDaySign.
 */
export function Week({ fill }: { fill?: SharedValue<number> }) {
  const t = useT();
  const language = useLanguage();
  const { link, muted } = useTheme();
  const { progress, today } = useLearner();
  const { width, fontScale } = useWindowDimensions();
  const textWidth = useTextWidth();

  const days = weekOf(today).map((day) => ({
    day,
    name: dayName(day, language, { weekday: "short" }),
  }));
  const longest = Math.max(...days.map(({ name }) => textWidth(name, NAME_SIZE)));
  const room = width - AROUND + GAP;
  const columns = Math.min(7, Math.floor(room / (longest * fontScale + GAP)));
  const dayWidth = Math.floor(room / columns) - GAP;
  const size = Math.min(dayWidth, MAX_SIGN);

  return (
    <View role="list" aria-label={t("pages.b1.week.label")} style={styles.week}>
      {days.map(({ day, name }) => {
        const isToday = day === today;
        const isDone = isPracticed(progress, day);
        const spoken = [
          dayName(day, language, { weekday: "long" }),
          isToday && t("pages.b1.week.today"),
          isDone && t("pages.b1.week.done"),
          !isToday && !isDone && t("pages.b1.week.open"),
        ];
        return (
          <View
            key={day}
            accessible
            aria-label={spoken.filter(Boolean).join(", ")}
            style={[styles.day, { width: dayWidth }]}
          >
            <Text style={[styles.name, isToday ? [styles.today, { color: link }] : { color: muted }]}>
              {name}
            </Text>
            {fill && isToday ? (
              <FillingDaySign fill={fill} size={size} />
            ) : (
              <DaySign sign={isDone ? "done" : isToday ? "today" : "open"} size={size} />
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  week: { flexDirection: "row", flexWrap: "wrap", gap: GAP },
  day: { alignItems: "center", gap: 4 },
  name: { fontSize: NAME_SIZE, lineHeight: 20 },
  today: { fontWeight: "700", textDecorationLine: "underline" },
});
