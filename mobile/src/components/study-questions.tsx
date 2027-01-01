import { useRef, useState } from "react";
import { StyleSheet, type View } from "react-native";
import { chooseStudyScope, goToStudyQuestion } from "../../../src/citizenship/actions";
import type { Question } from "../../../src/citizenship/question";
import { studyPlace } from "../../../src/citizenship/questions";
import { useT } from "../../../src/i18n";
import type { Progress } from "../../../src/progress";
import { useChangeAndFocus } from "../scroll";
import { useTheme } from "../theme";
import { BookmarkToggle } from "./bookmark-toggle";
import { Button } from "./button";
import { ChoiceSheet } from "./choice-sheet";
import { QuestionView } from "./question-view";
import { RadioGroup } from "./radio-group";
import { Screen } from "./screen";
import { StateLine } from "./state-line";
import { StepButtons } from "./step-buttons";
import { Text } from "./text";

const SCOPES = ["general", "state"] as const;

/** Browses the questions one at a time. Reading saves only the place (D33), no results (D23). */
export function StudyQuestions({ catalog, progress }: { catalog: Question[]; progress: Progress }) {
  const t = useT();
  const { ink } = useTheme();
  const changeAndFocus = useChangeAndFocus();
  const heading = useRef<View>(null);
  const [isListOpen, setListOpen] = useState(false);
  const { scope } = progress.study;
  const { questions, position } = studyPlace(catalog, progress);
  const question: Question | undefined = questions[position];

  // Without "firstTap": nothing can be answered here, so fast taps on "Next" all count.
  const show = (to: number) => changeAndFocus(() => goToStudyQuestion(to), heading);

  return (
    <Screen
      bar={
        question && (
          <StepButtons
            onPrevious={position > 0 ? () => show(position - 1) : undefined}
            onNext={position < questions.length - 1 ? () => show(position + 1) : undefined}
          />
        )
      }
    >
      <RadioGroup
        legend={t("pages.study.scope")}
        options={SCOPES.map((value) => ({ value, label: t(`pages.study.scopes.${value}`) }))}
        value={scope}
        onChange={chooseStudyScope}
      />
      {scope === "state" && <StateLine />}
      {question ? (
        <>
          <QuestionView
            question={question}
            label={t("question.position", { number: position + 1, total: questions.length })}
            labelRef={heading}
          />
          <BookmarkToggle questionId={question.id} />
          <Button onPress={() => setListOpen(true)}>{t("pages.study.goTo")}</Button>
        </>
      ) : (
        <Text style={[styles.text, { color: ink }]}>{t("pages.study.noState")}</Text>
      )}
      {isListOpen && (
        <ChoiceSheet
          isGrid
          heading={t("pages.study.goTo")}
          options={questions.map(({ number }, index) => ({ value: index, label: `${number}` }))}
          value={position}
          onChoose={(to) => {
            setListOpen(false);
            show(to);
          }}
          onClose={() => setListOpen(false)}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 16, lineHeight: 24 },
});
