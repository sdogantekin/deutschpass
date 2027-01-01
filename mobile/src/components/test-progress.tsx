import { StyleSheet, View } from "react-native";
import { GENERAL_COUNT, STATE_COUNT } from "../../../src/citizenship/exam";
import type { Question } from "../../../src/citizenship/question";
import { accuracyPercent, countAnswered, readiness, statsOf } from "../../../src/citizenship/stats";
import { useLanguage, useT } from "../../../src/i18n";
import type { Progress } from "../../../src/progress";
import { useTheme } from "../theme";
import { BoxHeading } from "./box-heading";
import { Text } from "./text";

/** Answered questions, accuracy, and readiness. */
export function TestProgress({ catalog, progress }: { catalog: Question[]; progress: Progress }) {
  const t = useT();
  const language = useLanguage();
  const { ink } = useTheme();
  const { attempts, results, state } = progress;
  const average = readiness(attempts);

  return (
    <View style={styles.progress}>
      <BoxHeading>{t("progress.heading")}</BoxHeading>
      {!average && countAnswered(progress) === 0 ? (
        <Text style={[styles.text, { color: ink }]}>{t("progress.empty")}</Text>
      ) : (
        <>
          <ScopeProgress
            name={t("pages.study.scopes.general")}
            questions={catalog.filter(({ scope }) => scope === "general")}
            results={results}
          />
          {state && (
            <ScopeProgress
              name={t(`states.${state}`)}
              nameLanguage={language === "tr" ? "de" : undefined} // the Turkish texts use the German names
              questions={catalog.filter((question) => question.state === state)}
              results={results}
            />
          )}
          {/* The score of a single exam is at the top of the screen. */}
          {attempts.length !== 1 && (
            <View>
              <Text role="heading" style={[styles.name, { color: ink }]}>
                {t("progress.exams")}
              </Text>
              <Text style={[styles.text, { color: ink }]}>
                {average
                  ? t("progress.examAverage", {
                      count: average.exams,
                      // One decimal, because 16.7 rounded to 17 would look like a pass.
                      average: new Intl.NumberFormat(language, {
                        maximumFractionDigits: 1,
                      }).format(average.averageScore),
                      total: GENERAL_COUNT + STATE_COUNT,
                    })
                  : t("progress.noExams")}
              </Text>
            </View>
          )}
        </>
      )}
    </View>
  );
}

function ScopeProgress({
  name,
  nameLanguage,
  questions,
  results,
}: {
  name: string;
  nameLanguage?: string;
  questions: Question[];
  results: Progress["results"];
}) {
  const t = useT();
  const { ink } = useTheme();
  const { total, seen, correct, wrong } = statsOf(questions, results);
  const percent = accuracyPercent(correct, wrong);

  return (
    <View>
      <Text
        role="heading"
        accessibilityLanguage={nameLanguage}
        style={[styles.name, { color: ink }]}
      >
        {name}
      </Text>
      <Text style={[styles.text, { color: ink }]}>
        {t("progress.answered", { number: seen, total })}
      </Text>
      {percent !== null && (
        <Text style={[styles.text, { color: ink }]}>{t("progress.accuracy", { percent })}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  progress: { gap: 16 },
  name: { fontSize: 18, lineHeight: 26, fontWeight: "700" },
  text: { fontSize: 16, lineHeight: 24 },
});
