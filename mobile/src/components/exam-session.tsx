import { useState, type RefObject } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { answerExam, goToExamQuestion, toggleExamFlag } from "../../../src/citizenship/actions";
import { countUnanswered } from "../../../src/citizenship/attempt";
import type { Question } from "../../../src/citizenship/question";
import { useLanguage, useT } from "../../../src/i18n";
import type { RunningExam } from "../../../src/progress";
import { firstTap } from "../first-tap";
import { vibrate } from "../haptics";
import { useDirection } from "../movement";
import type { useChangeAndFocus } from "../scroll";
import { useTheme } from "../theme";
import { Button, SmallButton } from "./button";
import { CheckBox } from "./check-box";
import { ConfirmDialog } from "./confirm-dialog";
import { ExamOverview } from "./exam-overview";
import { ExamTimer } from "./exam-timer";
import { QuestionTools } from "./question-tools";
import { QuestionView } from "./question-view";
import { Screen } from "./screen";
import { SlideIn } from "./slide-in";
import { StepButtons } from "./step-buttons";
import { Text } from "./text";

/** The running exam. Nothing here says whether an answer is right. */
export function ExamSession({
  exam,
  question,
  heading,
  changeAndFocus,
  onFinish,
  onCancel,
}: {
  exam: RunningExam;
  question: Question; // the one at exam.position
  heading: RefObject<View | null>;
  changeAndFocus: ReturnType<typeof useChangeAndFocus>;
  onFinish: () => void;
  onCancel: () => void;
}) {
  const t = useT();
  const language = useLanguage();
  const { ink, muted } = useTheme();
  const [opened, setOpened] = useState<
    "overview" | "overviewClosing" | "finish" | "cancel" | null
  >(null);
  const { startedAt, position, answers, flagged } = exam;
  const isLast = position === answers.length - 1;
  const unanswered = countUnanswered(exam);
  const from = useDirection(position);

  const show = (to: number, isFocusLater = false) =>
    changeAndFocus(() => goToExamQuestion(startedAt, to), heading, "top", isFocusLater);
  /** One tick for every choice: nothing here may say whether it is right. */
  function handleChoose(index: number) {
    if (index === answers[position]) return;
    void vibrate("tick");
    answerExam(startedAt, position, index);
  }
  const askToFinish = () => firstTap(() => setOpened("finish"));
  const close = () => setOpened(null);

  return (
    <Screen
      top={
        <View style={styles.top}>
          <ExamTimer exam={exam} />
          <SmallButton onPress={() => firstTap(() => setOpened("overview"))}>
            {t("pages.exam.overview")}
          </SmallButton>
        </View>
      }
      bar={
        <StepButtons
          onPrevious={position > 0 ? () => firstTap(() => show(position - 1)) : undefined}
          onNext={isLast ? askToFinish : () => firstTap(() => show(position + 1))}
          nextLabel={isLast ? t("pages.exam.finish.button") : undefined}
        />
      }
    >
      <View style={styles.state}>
        <Text style={[styles.text, { color: muted }]}>{t("pages.exam.state")}:</Text>
        {/* The Turkish texts use the German names. */}
        <Text
          accessibilityLanguage={language === "tr" ? "de" : undefined}
          style={[styles.text, { color: muted }]}
        >
          {t(`states.${exam.state}`)}
        </Text>
      </View>
      <QuestionTools question={question} />
      <SlideIn key={position} from={from}>
        <QuestionView
          question={question}
          label={t("question.position", { number: position + 1, total: answers.length })}
          labelRef={heading}
          hasOwnToggle={false}
          onChoose={handleChoose}
          chosen={answers[position]}
        />
        <CheckBox
          label={t("pages.exam.flag")}
          checked={flagged.includes(question.id)}
          onPress={() => toggleExamFlag(startedAt, question.id)}
        />
      </SlideIn>
      {!isLast && <Button onPress={askToFinish}>{t("pages.exam.finish.button")}</Button>}
      <SmallButton onPress={() => firstTap(() => setOpened("cancel"))}>
        {t("pages.exam.cancel.button")}
      </SmallButton>
      {(opened === "overview" || opened === "overviewClosing") && (
        <ExamOverview
          exam={exam}
          isClosing={opened === "overviewClosing"}
          onGoTo={(to) => {
            const isLater = Platform.OS === "ios"; // see Sheet
            setOpened(isLater ? "overviewClosing" : null);
            show(to, isLater);
          }}
          onClose={close}
          onClosed={() => changeAndFocus(close, heading, "stay")}
        />
      )}
      {opened === "finish" && (
        <ConfirmDialog
          heading={t("pages.exam.finish.heading")}
          backLabel={t("pages.exam.back")}
          confirmLabel={t("pages.exam.finish.confirm")}
          onBack={close}
          onConfirm={onFinish}
        >
          <Text style={[styles.text, { color: ink }]}>
            {unanswered > 0
              ? t("pages.exam.finish.unanswered", { number: unanswered })
              : t("pages.exam.finish.allAnswered")}
          </Text>
          {flagged.length > 0 && (
            <Text style={[styles.text, { color: ink }]}>
              {t("pages.exam.finish.flagged", { number: flagged.length })}
            </Text>
          )}
          <Text style={[styles.text, { color: ink }]}>{t("pages.exam.finish.final")}</Text>
        </ConfirmDialog>
      )}
      {opened === "cancel" && (
        <ConfirmDialog
          heading={t("pages.exam.cancel.heading")}
          backLabel={t("pages.exam.back")}
          confirmLabel={t("pages.exam.cancel.confirm")}
          onBack={close}
          onConfirm={onCancel}
        >
          <Text style={[styles.text, { color: ink }]}>{t("pages.exam.cancel.text")}</Text>
        </ConfirmDialog>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 16,
  },
  state: { flexDirection: "row", flexWrap: "wrap", columnGap: 6 },
  text: { fontSize: 16, lineHeight: 24 },
});
