import { StyleSheet } from "react-native";
import { GENERAL_COUNT, STATE_COUNT } from "../../../src/citizenship/exam";
import { readiness } from "../../../src/citizenship/stats";
import { useLanguage, useT } from "../../../src/i18n";
import type { ExamAttempt } from "../../../src/progress";
import { useTheme } from "../theme";
import { IN_BOX } from "./box";
import { WholeWords } from "./text";

/** Readiness: the average of the last exams. Nothing without exams. */
export function ExamAverage({ attempts }: { attempts: ExamAttempt[] }) {
  const t = useT();
  const language = useLanguage();
  const { ink } = useTheme();
  const result = readiness(attempts);
  if (!result) return null;

  return (
    <WholeWords inset={IN_BOX} style={[styles.text, { color: ink }]}>
      {t("progress.examAverage", {
        count: result.exams,
        // One decimal, because 16.7 rounded to 17 would look like a pass.
        average: new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(
          result.averageScore,
        ),
        total: GENERAL_COUNT + STATE_COUNT,
      })}
    </WholeWords>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 16, lineHeight: 24 },
});
