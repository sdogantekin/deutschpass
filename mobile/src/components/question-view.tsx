import { useRef, type ReactNode, type Ref } from "react";
import { StyleSheet, View } from "react-native";
import { chooseContentLanguage } from "../../../src/citizenship/actions";
import { activeContentLanguage } from "../../../src/citizenship/content-language";
import { markOf } from "../../../src/citizenship/mark";
import type { Question } from "../../../src/citizenship/question";
import {
  hasTranslation,
  translationLanguage,
  translationOf,
} from "../../../src/citizenship/translation";
import { useLanguage, useT } from "../../../src/i18n";
import { useProgress } from "../../../src/progress";
import { firstTap } from "../first-tap";
import { useChangeAndFocus } from "../scroll";
import { useTheme } from "../theme";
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
  const saved = useProgress()?.progress.contentLanguage ?? null;
  const translateTo = translationLanguage(activeContentLanguage(saved, language));
  const translation = translationOf(question.text, translateTo);
  const canChange = onChoose && chosen !== undefined;
  const explanation = question.explanation?.[language];

  function handleToggle() {
    const mode = translateTo ? "de" : activeContentLanguage(null, language);
    // The texts above it change too, so it must stay in view.
    changeAndFocus(() => chooseContentLanguage(mode), toggle, "nearest");
  }

  return (
    <View>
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
        <TextButton ref={toggle} onPress={handleToggle}>
          {t(translateTo ? "question.hideTranslation" : "question.showTranslation")}
        </TextButton>
      )}
      {question.image && (
        <QuestionImage key={question.id} question={question} file={question.image} />
      )}
      <View
        role={canChange ? "radiogroup" : undefined}
        aria-label={canChange ? question.text.de : undefined}
        style={styles.answers}
      >
        {question.answers.map((answer, index) =>
          onChoose ? (
            <AnswerButton
              key={index}
              answer={answer}
              translateTo={translateTo}
              checked={canChange ? index === chosen : undefined}
              onChoose={() => (canChange ? onChoose(index) : firstTap(() => onChoose(index)))}
            />
          ) : (
            <ShownAnswer
              key={index}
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
