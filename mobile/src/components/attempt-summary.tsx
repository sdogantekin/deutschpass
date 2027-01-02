import { StyleSheet, View } from "react-native";
import { countUnanswered, isTimeOver } from "../../../src/citizenship/attempt";
import { isPassed, PASS_SCORE } from "../../../src/citizenship/exam";
import { useLanguage, useT } from "../../../src/i18n";
import { formatDate, formatTime } from "../../../src/lib/format-time";
import type { ExamAttempt } from "../../../src/progress";
import { firstTap } from "../first-tap";
import { shareText } from "../share";
import { useTheme } from "../theme";
import { SmallButton } from "./button";
import { Celebration } from "./celebration";
import { CountUp } from "./count-up";
import { MarkIcon } from "./mark-icon";
import { Text, WholeWords } from "./text";
import { ValueRows } from "./value-rows";

export function AttemptSummary({ attempt }: { attempt: ExamAttempt }) {
  const t = useT();
  const language = useLanguage();
  const { ink, muted, correct, wrong } = useTheme();
  const { score, state, startedAt, durationSec } = attempt;
  const total = attempt.questionIds.length;
  const unanswered = countUnanswered(attempt);
  const passed = isPassed(score);
  const color = passed ? correct : wrong;
  const scoreText = (number: number) => t("pages.results.score", { score: number, total });

  return (
    <View style={styles.summary}>
      <Celebration occasion={`exam ${startedAt}`} />
      {isTimeOver(attempt) && (
        <Text style={[styles.text, { color: ink }]}>{t("pages.results.timeOver")}</Text>
      )}
      <View style={styles.result}>
        <MarkIcon isWrong={!passed} color={color} size={28} />
        <WholeWords inset={68} role="heading" style={[styles.heading, { color }]}>
          {t(passed ? "pages.results.passed" : "pages.results.failed")}
        </WholeWords>
      </View>
      <CountUp value={score} of={`exam ${startedAt}`} isOpening>
        {(number, isWaiting) => (
          <WholeWords
            inset={32}
            aria-label={scoreText(score)}
            style={[styles.score, { color: ink }, isWaiting && styles.waiting]}
          >
            {scoreText(number)}
          </WholeWords>
        )}
      </CountUp>
      <Text style={[styles.text, styles.rule, { color: muted }]}>
        {t("pages.results.rule", { pass: PASS_SCORE })}
      </Text>
      <ValueRows
        rows={[
          { label: t("pages.results.wrong"), value: total - score - unanswered },
          { label: t("pages.results.unanswered"), value: unanswered },
          { label: t("pages.results.duration"), value: formatTime(durationSec) },
          { label: t("pages.results.date"), value: formatDate(startedAt, language) },
          {
            label: t("pages.results.state"),
            value: t(`states.${state}`),
            language: language === "tr" ? "de" : undefined, // the Turkish texts use the German names
          },
        ]}
      />
      {passed && (
        <SmallButton
          onPress={() =>
            firstTap(() => void shareText(t("app.share.resultText", { score, total }), language))
          }
        >
          {t("app.share.result")}
        </SmallButton>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  summary: { gap: 8 },
  text: { fontSize: 16, lineHeight: 24 },
  result: { flexDirection: "row", alignItems: "center", gap: 8 },
  heading: { flexShrink: 1, fontSize: 24, lineHeight: 32, fontWeight: "700" },
  waiting: { opacity: 0 },
  score: { fontSize: 20, lineHeight: 28, fontWeight: "700" },
  rule: { marginBottom: 8 },
});
