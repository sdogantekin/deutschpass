import { StyleSheet } from "react-native";
import { useRemainingSeconds } from "../../../src/citizenship/use-remaining-seconds";
import { useT } from "../../../src/i18n";
import { useProgress, type RunningExam } from "../../../src/progress";
import { useTheme } from "../theme";
import { Text } from "./text";

export function RunningExamNote() {
  const exam = useProgress()?.progress.exam;
  return exam && <Note exam={exam} />;
}

function Note({ exam }: { exam: RunningExam }) {
  const t = useT();
  const { ink } = useTheme();
  // At 0, the exam is about to end.
  if (!useRemainingSeconds(exam)) return null;
  return <Text style={[styles.note, { color: ink }]}>{t("pages.test.exam.running")}</Text>;
}

const styles = StyleSheet.create({
  note: { fontSize: 16, lineHeight: 24, fontWeight: "700" },
});
