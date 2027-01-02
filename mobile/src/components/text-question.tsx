import { useRef, useState, type Ref, type RefObject } from "react";
import { ScrollView, StyleSheet, type View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { optionsOf, rightOption, type B1Text } from "../../../src/b1/text";
import { useLanguage, useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { useShowSolution } from "../scroll";
import { useTheme } from "../theme";
import { Button, SmallButton } from "./button";
import { ExerciseChoice } from "./exercise-choice";
import { GermanText } from "./german-text";
import { ListenBox } from "./listen-box";
import { Proof } from "./proof";
import { IN_RESULT, ResultBox } from "./result-box";
import { Screen } from "./screen";
import { SessionProgress } from "./session-progress";
import { Sheet } from "./sheet";
import { SlideIn } from "./slide-in";
import type { Sound } from "./text-start";
import { WholeWords } from "./text";

/** One question about a text. A text to listen to stays hidden until the end. */
export function TextQuestionView({
  text,
  position,
  answer,
  from,
  sound,
  headingRef,
  feedbackRef,
  onAnswer,
  onNext,
}: {
  text: B1Text;
  position: number;
  answer: string | undefined;
  from: number; // see SlideIn
  sound: Sound;
  headingRef: RefObject<View | null>;
  feedbackRef: Ref<View>;
  onAnswer: (answer: string) => void;
  onNext: () => void;
}) {
  const t = useT();
  const language = useLanguage();
  const { ink } = useTheme();
  const feedback = useRef<View>(null);
  const question = text.questions[position];
  const total = text.questions.length;
  const right = rightOption(question);
  const isAnswered = answer !== undefined;
  const isListening = text.kind === "listen";
  useShowSolution(isAnswered, question.id, feedback, headingRef);

  return (
    <Screen
      bar={
        // There from the start, so that nothing moves with the answer.
        <Button kind="main" disabled={!isAnswered} onPress={onNext}>
          {t(position === total - 1 ? "pages.tip.exercise.toResult" : "pages.tip.exercise.next")}
        </Button>
      }
    >
      <SessionProgress
        name={t("question.position", { number: position + 1, total })}
        value={position + (isAnswered ? 1 : 0)}
        max={total}
        text={`${position + 1} / ${total}`}
        isNeutral
      />
      {isListening ? <ListenBox {...sound} text={text} /> : <TextButton text={text} />}
      <SlideIn from={from}>
        <WholeWords
          ref={headingRef}
          inset={32}
          role="heading"
          accessibilityLanguage="de"
          style={[styles.question, { color: ink }]}
        >
          {question.de}
        </WholeWords>
        <ExerciseChoice
          options={optionsOf(question)}
          right={right}
          answer={answer}
          onAnswer={onAnswer}
        />
        {isAnswered && (
          <ResultBox
            ref={feedback}
            resultRef={feedbackRef}
            isRight={answer === right}
            result={t(answer === right ? "pages.tip.exercise.right" : "pages.tip.exercise.wrong")}
          >
            <WholeWords inset={IN_RESULT} marks={{}} style={[styles.text, { color: ink }]}>
              {question.explanation[language]}
            </WholeWords>
            {!isListening && <Proof inset={IN_RESULT}>{question.proof}</Proof>}
          </ResultBox>
        )}
      </SlideIn>
    </Screen>
  );
}

/** Opens the text above the question. */
function TextButton({ text }: { text: B1Text }) {
  const t = useT();
  const { bottom } = useSafeAreaInsets();
  const [isOpen, setOpen] = useState(false);

  return (
    <>
      <SmallButton onPress={() => firstTap(() => setOpen(true))}>{t("pages.text.show")}</SmallButton>
      {isOpen && (
        <Sheet heading={t("pages.text.text")} onClose={() => setOpen(false)}>
          <ScrollView contentContainerStyle={[styles.sheet, { paddingBottom: bottom + 16 }]}>
            <GermanText text={text} />
          </ScrollView>
        </Sheet>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  question: { fontSize: 20, lineHeight: 30, fontWeight: "700" },
  text: { fontSize: 16, lineHeight: 24 },
  sheet: { padding: 16 },
});
