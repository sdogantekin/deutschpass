import { useRef, useState, type Ref, type RefObject } from "react";
import { StyleSheet, View } from "react-native";
import { tilesOf, type Exercise } from "../../../src/b1/tip";
import { buildAnswer, isRight, optionsOf, rightSentences } from "../../../src/b1/tip-answer";
import { useLanguage, useT } from "../../../src/i18n";
import { firstTap, GAP_MS, laterTap } from "../first-tap";
import { useShowSolution } from "../scroll";
import { tint, useTheme } from "../theme";
import { Button } from "./button";
import { BuiltSentence, SentenceBuilder } from "./exercise-build";
import { ExerciseChoice } from "./exercise-choice";
import { ExerciseMistake } from "./exercise-mistake";
import { IN_RESULT, ResultBox } from "./result-box";
import { Screen } from "./screen";
import { SessionProgress } from "./session-progress";
import { SlideIn } from "./slide-in";
import { WholeWords } from "./text";

/** One question of a mini lesson (D56). */
export function LessonExercise({
  exercise,
  position,
  total,
  answer,
  from,
  headingRef,
  feedbackRef,
  onAnswer,
  onNext,
}: {
  exercise: Exercise;
  position: number;
  total: number;
  answer: string | undefined;
  from: number; // see SlideIn
  headingRef: RefObject<View | null>; // to move the focus to a new exercise (D17)
  feedbackRef: Ref<View>;
  onAnswer: (answer: string) => void;
  onNext: () => void;
}) {
  const t = useT();
  const { muted } = useTheme();
  const [placed, setPlaced] = useState<number[]>([]); // the parts of "build", as indexes of tiles
  const takenBackAt = useRef(-Infinity);
  const check = useRef<View>(null);
  const feedback = useRef<View>(null);
  const isAnswered = answer !== undefined;
  useShowSolution(isAnswered, exercise.id, feedback, headingRef);

  const tiles = exercise.kind === "build" ? tilesOf(exercise.right) : [];
  const isFull = placed.length === tiles.length;

  function handlePlace(tile: number) {
    const place = () => setPlaced((current) => [...current, tile]);
    // Quick taps on several words all count, but after the last one comes "Check".
    if (placed.length === tiles.length - 1) firstTap(place);
    else laterTap(place);
  }

  /** The other placed words move under the finger, so a second tap does not count there. */
  function handleTakeBack(tile: number) {
    const now = performance.now();
    if (now - takenBackAt.current < GAP_MS) return;
    laterTap(() => {
      takenBackAt.current = now;
      setPlaced((current) => current.filter((other) => other !== tile));
    });
  }

  return (
    <Screen
      bar={
        exercise.kind === "build" && !isAnswered ? (
          <Button
            ref={check}
            kind="main"
            disabled={!isFull}
            onPress={() => onAnswer(buildAnswer(placed.map((tile) => tiles[tile])))}
          >
            {t("pages.tip.exercise.check")}
          </Button>
        ) : (
          // There from the start, so that nothing moves with the answer.
          <Button kind="main" disabled={!isAnswered} onPress={onNext}>
            {t(position === total - 1 ? "pages.tip.exercise.toResult" : "pages.tip.exercise.next")}
          </Button>
        )
      }
    >
      <SessionProgress
        name={t("question.position", { number: position + 1, total })}
        value={position + (isAnswered ? 1 : 0)}
        max={total}
        text={`${position + 1} / ${total}`}
        isNeutral
      />
      <SlideIn from={from}>
        <View style={styles.task}>
          <WholeWords
            ref={headingRef}
            inset={32}
            role="heading"
            style={[styles.text, { color: muted }]}
          >
            {t(`pages.tip.exercise.${exercise.kind}`)}
          </WholeWords>
          <Task exercise={exercise} isAnswered={isAnswered} />
        </View>
        {(exercise.kind === "gap" || exercise.kind === "reply") && (
          <ExerciseChoice
            options={optionsOf(exercise)}
            right={exercise.answer}
            answer={answer}
            onAnswer={onAnswer}
          />
        )}
        {exercise.kind === "mistake" && (
          <ExerciseMistake exercise={exercise} answer={answer} onAnswer={onAnswer} />
        )}
        {exercise.kind === "build" &&
          (isAnswered ? (
            <BuiltSentence exercise={exercise} answer={answer} />
          ) : (
            <SentenceBuilder
              exercise={exercise}
              tiles={tiles}
              placed={placed}
              checkRef={check}
              onPlace={handlePlace}
              onTakeBack={handleTakeBack}
            />
          ))}
        {isAnswered && (
          <Feedback ref={feedback} resultRef={feedbackRef} exercise={exercise} answer={answer} />
        )}
      </SlideIn>
    </Screen>
  );
}

/** What the exercise is about, if there is more than the kind to say. */
function Task({ exercise, isAnswered }: { exercise: Exercise; isAnswered: boolean }) {
  const t = useT();
  const language = useLanguage();
  const { ink, link, card, line } = useTheme();
  const style = [styles.sentence, { color: ink }];

  switch (exercise.kind) {
    case "gap": {
      const { de, hint, answer } = exercise;
      const longest = Math.max(...optionsOf(exercise).map((option) => option.length));
      const shown = isAnswered ? answer : t("pages.tip.exercise.blank");
      // As wide as the longest option, so that hardly anything moves later.
      const gap = isAnswered ? `\u00a0${answer}\u00a0` : "\u00a0".repeat(2 * longest);
      const end = hint ? ` (${hint})` : "";
      return (
        <WholeWords
          inset={32}
          accessibilityLanguage="de"
          aria-label={de.replace("___", shown) + end}
          marks={{ color: link, textDecorationLine: "underline" }}
          style={style}
        >
          {de.replace("___", `[${gap}]`) + end}
        </WholeWords>
      );
    }
    case "reply":
      return (
        <View style={[styles.bubble, { backgroundColor: card, borderColor: line }]}>
          <WholeWords inset={68} accessibilityLanguage="de" style={style}>
            {exercise.de}
          </WholeWords>
        </View>
      );
    case "build":
      return (
        <WholeWords inset={32} style={style}>
          {exercise.meaning[language]}
        </WholeWords>
      );
    case "mistake":
      return null;
  }
}

function Feedback({
  ref,
  resultRef,
  exercise,
  answer,
}: {
  ref: Ref<View>;
  resultRef: Ref<View>;
  exercise: Exercise;
  answer: string;
}) {
  const t = useT();
  const language = useLanguage();
  const { ink, muted, correct } = useTheme();
  const right = isRight(exercise, answer);
  const sentences = exercise.kind === "build" ? rightSentences(exercise, answer) : null;
  // For the other kinds, the options show it.
  const solution = exercise.kind === "mistake" ? exercise.right : sentences?.first;

  return (
    <ResultBox
      ref={ref}
      resultRef={resultRef}
      isRight={right}
      result={t(right ? "pages.tip.exercise.right" : "pages.tip.exercise.wrong")}
    >
      {solution && (
        <WholeWords
          inset={IN_RESULT}
          marks={{ backgroundColor: tint(correct, 0.2) }}
          accessibilityLanguage="de"
          style={[styles.solution, { color: ink }]}
        >
          {solution}
        </WholeWords>
      )}
      {/* For "build", it is the task. */}
      {exercise.kind !== "build" && (
        <WholeWords inset={IN_RESULT} style={[styles.text, { color: muted }]}>
          {exercise.meaning[language]}
        </WholeWords>
      )}
      <WholeWords inset={IN_RESULT} marks={{}} style={[styles.text, { color: ink }]}>
        {exercise.explanation[language]}
      </WholeWords>
      {!!sentences?.others.length && (
        <View>
          <WholeWords inset={IN_RESULT} style={[styles.text, { color: muted }]}>
            {t("pages.tip.exercise.alsoRight")}
          </WholeWords>
          {sentences.others.map((sentence) => (
            <WholeWords
              key={sentence}
              inset={IN_RESULT}
              accessibilityLanguage="de"
              style={[styles.text, { color: ink }]}
            >
              {sentence}
            </WholeWords>
          ))}
        </View>
      )}
    </ResultBox>
  );
}

const styles = StyleSheet.create({
  task: { gap: 4 },
  text: { fontSize: 16, lineHeight: 24 },
  sentence: { fontSize: 20, lineHeight: 30, fontWeight: "700" },
  bubble: {
    alignSelf: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 2,
    borderRadius: 16,
    borderBottomLeftRadius: 0,
  },
  solution: { fontSize: 18, lineHeight: 26 },
});
