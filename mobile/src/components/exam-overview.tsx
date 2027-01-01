import { Pressable, ScrollView, StyleSheet, View, type ColorValue } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { countUnanswered } from "../../../src/citizenship/attempt";
import { useT } from "../../../src/i18n";
import type { RunningExam } from "../../../src/progress";
import { firstTap } from "../first-tap";
import { useTheme } from "../theme";
import { GRID_GAP, Sheet, useGrid } from "./sheet";
import { Text } from "./text";

// Not a check mark, which means "correct" in the rest of the app.
const PATHS = {
  answered: "M10 4a6 6 0 1 0 0 12a6 6 0 1 0 0-12",
  flagged: "M5 19V2h11l-3 4 3 4H5",
};

/** All questions of the exam with their state, as numbers to jump to. */
export function ExamOverview({
  exam,
  isClosing,
  onGoTo,
  onClose,
  onClosed,
}: {
  exam: RunningExam;
  isClosing: boolean; // see Sheet
  onGoTo: (position: number) => void;
  onClose: () => void;
  onClosed: () => void;
}) {
  const t = useT();
  const { ink, page, card, muted } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const { cellWidth } = useGrid();
  const { questionIds, answers, flagged, position } = exam;
  const total = answers.length;

  return (
    <Sheet
      heading={t("pages.exam.overview")}
      isClosing={isClosing}
      onClose={onClose}
      onClosed={onClosed}
    >
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottom + 16 }]}>
        <Text style={[styles.text, { color: ink }]}>
          {t("pages.exam.answeredCount", { number: total - countUnanswered(exam), total })}
        </Text>
        <View style={styles.grid}>
          {questionIds.map((id, index) => {
            const isCurrent = index === position;
            const isAnswered = answers[index] !== null;
            const isFlagged = flagged.includes(id);
            const color = isCurrent ? page : ink;
            const name = [
              t("pages.exam.question", { number: index + 1 }),
              isCurrent && t("pages.exam.marks.current"),
              isAnswered && t("pages.exam.marks.answered"),
              isFlagged && t("pages.exam.marks.flagged"),
            ];
            return (
              <Pressable
                key={id}
                role="button"
                aria-label={name.filter(Boolean).join(", ")}
                onPress={() => firstTap(() => onGoTo(index))}
                style={({ pressed }) => [
                  styles.cell,
                  {
                    width: cellWidth,
                    backgroundColor: isCurrent ? ink : card,
                    borderColor: isCurrent ? ink : muted,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.text, isCurrent && styles.current, { color }]}>
                  {index + 1}
                </Text>
                <View style={styles.marks}>
                  {isAnswered && <Mark mark="answered" color={color} />}
                  {isFlagged && <Mark mark="flagged" color={color} />}
                </View>
              </Pressable>
            );
          })}
        </View>
        {/* The buttons have the same information in their names. */}
        <View aria-hidden style={styles.legend}>
          <View style={styles.entry}>
            <View style={[styles.sample, { backgroundColor: ink }]} />
            <Text style={[styles.small, { color: muted }]}>{t("pages.exam.marks.current")}</Text>
          </View>
          {(["answered", "flagged"] as const).map((mark) => (
            <View key={mark} style={styles.entry}>
              <Mark mark={mark} color={muted} />
              <Text style={[styles.small, { color: muted }]}>{t(`pages.exam.marks.${mark}`)}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </Sheet>
  );
}

function Mark({ mark, color }: { mark: keyof typeof PATHS; color: ColorValue }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 20 20">
      <Path
        d={PATHS[mark]}
        fill={color}
        stroke={color}
        strokeWidth={mark === "flagged" ? 3 : 1}
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  content: { gap: 16, padding: 16 },
  text: { fontSize: 16, lineHeight: 24 },
  current: { fontWeight: "700", textDecorationLine: "underline" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: GRID_GAP },
  cell: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 2,
    borderWidth: 2,
    borderRadius: 8,
  },
  pressed: { opacity: 0.6 },
  marks: { height: 16, flexDirection: "row", gap: 2 },
  legend: { flexDirection: "row", flexWrap: "wrap", columnGap: 20, rowGap: 4 },
  entry: { flexDirection: "row", alignItems: "center", gap: 8 },
  sample: { width: 16, height: 16, borderRadius: 2 },
  small: { fontSize: 14, lineHeight: 20 },
});
