import { useRef, useState } from "react";
import { Platform, StyleSheet, type View } from "react-native";
import { chooseStudyScope, goToStudyQuestion } from "../../../src/citizenship/actions";
import type { Question } from "../../../src/citizenship/question";
import { studyPlace } from "../../../src/citizenship/questions";
import { useT } from "../../../src/i18n";
import type { Progress } from "../../../src/progress";
import { firstTap } from "../first-tap";
import { useDirection } from "../movement";
import { useChangeAndFocus } from "../scroll";
import { useTheme } from "../theme";
import { Button } from "./button";
import { ChoiceSheet } from "./choice-sheet";
import { QuestionTools } from "./question-tools";
import { QuestionView } from "./question-view";
import { RadioGroup } from "./radio-group";
import { Screen } from "./screen";
import { SlideIn } from "./slide-in";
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
  const [list, setList] = useState<"open" | "closing" | null>(null);
  const { scope } = progress.study;
  const { questions, position } = studyPlace(catalog, progress);
  const question: Question | undefined = questions[position];
  const from = useDirection(position, scope);

  // Without "firstTap": nothing can be answered here, so fast taps on "Next" all count.
  const show = (to: number, isFocusLater = false) =>
    changeAndFocus(() => goToStudyQuestion(to), heading, "start", isFocusLater);
  const closeList = () => setList(null);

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
          <QuestionTools question={question} canSave />
          <SlideIn key={question.id} from={from}>
            <QuestionView
              question={question}
              label={t("question.position", { number: position + 1, total: questions.length })}
              labelRef={heading}
              hasOwnToggle={false}
            />
          </SlideIn>
          <Button onPress={() => firstTap(() => setList("open"))}>{t("pages.study.goTo")}</Button>
        </>
      ) : (
        <Text style={[styles.text, { color: ink }]}>{t("pages.study.noState")}</Text>
      )}
      {list && (
        <ChoiceSheet
          isGrid
          isClosing={list === "closing"}
          heading={t("pages.study.goTo")}
          options={questions.map(({ number }, index) => ({ value: index, label: `${number}` }))}
          value={position}
          onChoose={(to) => {
            const isLater = Platform.OS === "ios"; // see Sheet
            setList(isLater ? "closing" : null);
            show(to, isLater);
          }}
          onClose={closeList}
          onClosed={() => changeAndFocus(closeList, heading, "stay")}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 16, lineHeight: 24 },
});
