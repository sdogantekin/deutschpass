import { useEffect, useRef, type ReactNode, type Ref } from "react";
import { StyleSheet, View } from "react-native";
import { markOf } from "../../../src/citizenship/mark";
import type { Question } from "../../../src/citizenship/question";
import { hasTranslation, translationOf } from "../../../src/citizenship/translation";
import { useLanguage, useT } from "../../../src/i18n";
import { firstTap, laterTap } from "../first-tap";
import { useChangeAndFocus, useScroll } from "../scroll";
import { useTheme } from "../theme";
import { useTranslation } from "../use-translation";
import { AnswerButton, ShownAnswer } from "./answer";
import { TextButton } from "./button";
import { QuestionImage } from "./question-image";
import { Text, WholeWords } from "./text";

/**
 * One question. With `onChoose`, the user can answer and nothing gives the solution
 * away: with buttons for one final answer, or, if `chosen` is given too, with radio
 * buttons for an answer that can be changed. Without `onChoose`, the correct answer and
 * the explanation are shown. Needs a ScrollProvider around it.
 */
export function QuestionView({
  question,
  label,
  labelRef,
  onChoose,
  chosen,
  feedback,
}: {
  question: Question;
  label?: string; // for example "Question 21 of 300"
  labelRef?: Ref<View>; // to move the focus to a new question
  onChoose?: (index: number) => void;
  chosen?: number | null; // the user's answer. Null: none yet
  feedback?: ReactNode; // between the answers and the explanation
}) {
  const t = useT();
  const language = useLanguage();
  const { ink, muted } = useTheme();
  const changeAndFocus = useChangeAndFocus();
  const toggle = useRef<View>(null);
  const { translateTo, toggleTranslation } = useTranslation();
  const translation = translationOf(question.text, translateTo);
  const canChange = onChoose && chosen !== undefined;
  const explanation = question.explanation?.[language];

  // After the answer, as much of the solution as possible comes into view, but the chosen
  // and the right answer stay.
  const { showEnd } = useScroll();
  const view = useRef<View>(null);
  const firstMarked = useRef<View>(null);
  const openId = useRef<string>(null); // the question that could still be answered
  const isOpen = !!onChoose;
  useEffect(() => {
    if (!isOpen && openId.current === question.id) showEnd(view.current, firstMarked.current);
    openId.current = isOpen ? question.id : null;
  }, [isOpen, question.id, showEnd]);

  return (
    <View ref={view}>
      {label && (
        <Text ref={labelRef} style={[styles.text, styles.label, { color: muted }]}>
          {label}
        </Text>
      )}
      <WholeWords
        inset={32}
        role="heading"
        accessibilityLanguage="de"
        style={[styles.question, { color: ink }]}
      >
        {question.text.de}
      </WholeWords>
      {translateTo && translation && (
        <Text
          accessibilityLanguage={translateTo}
          android_hyphenationFrequency="full"
          style={[styles.text, styles.translation, { color: ink }]}
        >
          {translation}
        </Text>
      )}
      {hasTranslation(question, language) && (
        <TextButton
          ref={toggle}
          // The texts above it change too, so it must stay in view.
          onPress={() => changeAndFocus(toggleTranslation, toggle, "nearest")}
        >
          {t(translateTo ? "question.hideTranslation" : "question.showTranslation")}
        </TextButton>
      )}
      {question.image && (
        <QuestionImage key={question.id} question={question} file={question.image} />
      )}
      <View
        role={canChange ? "radiogroup" : undefined}
        style={styles.answers}
      >
        {question.answers.map((answer, index) =>
          onChoose ? (
            <AnswerButton
              key={index}
              answer={answer}
              translateTo={translateTo}
              checked={canChange ? index === chosen : undefined}
              onChoose={() => (canChange ? laterTap : firstTap)(() => onChoose(index))}
            />
          ) : (
            <ShownAnswer
              key={index}
              ref={
                index === Math.min(chosen ?? question.correctIndex, question.correctIndex)
                  ? firstMarked
                  : undefined
              }
              answer={answer}
              translateTo={translateTo}
              mark={markOf(index, question, chosen)}
            />
          ),
        )}
      </View>
      {feedback}
      {/* Always in the language of the app, also when the translation is hidden. */}
      {!onChoose && explanation && (
        <View style={styles.explanation}>
          <Text role="heading" style={[styles.heading, { color: ink }]}>
            {t("question.explanation")}
          </Text>
          <Text android_hyphenationFrequency="full" style={[styles.text, { color: ink }]}>
            {explanation}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 16, lineHeight: 24 },
  label: { marginBottom: 8 },
  question: { fontSize: 20, lineHeight: 28, fontWeight: "700" },
  translation: { marginTop: 8 },
  answers: { gap: 12, marginTop: 20 },
  explanation: { gap: 8, marginTop: 24 },
  heading: { fontSize: 18, lineHeight: 26, fontWeight: "700" },
});
