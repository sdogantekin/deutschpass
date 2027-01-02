import { useNavigation, type NativeStackNavigationProp } from "expo-router";
import { useEffect, useEffectEvent, useRef, type RefObject } from "react";
import type { View } from "react-native";
import { recordPracticeAnswer } from "../../../src/citizenship/actions";
import { selectPractice, type PracticeOptions } from "../../../src/citizenship/practice";
import {
  answerPracticeQuestion,
  closePracticeSession,
  endPracticeSession,
  goToPracticeQuestion,
  startPracticeSession,
  usePracticeSession,
  type PracticeSession,
} from "../../../src/citizenship/practice-session";
import type { Question } from "../../../src/citizenship/question";
import { useT } from "../../../src/i18n";
import type { Progress } from "../../../src/progress";
import { firstTap } from "../first-tap";
import { vibrate } from "../haptics";
import { useDirection } from "../movement";
import { markPractice } from "../reminder";
import { useChangeAndFocus } from "../scroll";
import { AnswerFeedback } from "./answer-feedback";
import { SmallButton } from "./button";
import { PracticeStart } from "./practice-start";
import { PracticeSummary } from "./practice-summary";
import { QuestionTools } from "./question-tools";
import { QuestionView } from "./question-view";
import { Screen } from "./screen";
import { SlideIn } from "./slide-in";
import { StepButtons } from "./step-buttons";

type ChangeAndFocus = ReturnType<typeof useChangeAndFocus>;

/** The start screen, the running session, or its summary. */
export function Practice({ catalog, progress }: { catalog: Question[]; progress: Progress }) {
  const session = usePracticeSession(progress.state);
  const changeAndFocus = useChangeAndFocus();
  const heading = useRef<View>(null); // of what is on screen

  // A session that "More options" has started is new when this screen comes back.
  const navigation = useNavigation<NativeStackNavigationProp<Record<string, undefined>>>();
  const ids = session?.questionIds;
  const leftWith = useRef(ids);
  const leave = useEffectEvent(() => void (leftWith.current = ids));
  const comeBack = useEffectEvent(() => {
    if (ids && ids !== leftWith.current) changeAndFocus(() => {}, heading, "stay");
    leftWith.current = ids;
  });
  useEffect(() => navigation.addListener("blur", () => leave()), [navigation]);
  // Not before the movement is over, because the screen reader looks for a place of its own then.
  useEffect(
    () =>
      navigation.addListener("transitionEnd", ({ data }) => {
        if (!data.closing) comeBack();
      }),
    [navigation],
  );

  function handleStart(options: PracticeOptions) {
    const ids = selectPractice(catalog, progress, options, Math.random);
    changeAndFocus(() => startPracticeSession(ids, progress.state), heading);
  }

  if (!session) {
    return (
      <PracticeStart
        catalog={catalog}
        progress={progress}
        headingRef={heading}
        onStart={handleStart}
      />
    );
  }
  const question = catalog.find(({ id }) => id === session.questionIds[session.position]);
  if (!question) {
    return (
      <PracticeSummary
        catalog={catalog}
        session={session}
        headingRef={heading}
        onRestart={() => firstTap(() => changeAndFocus(closePracticeSession, heading))}
      />
    );
  }
  return (
    <Session
      session={session}
      question={question}
      heading={heading}
      changeAndFocus={changeAndFocus}
    />
  );
}

function Session({
  session: { position, answers },
  question,
  heading,
  changeAndFocus,
}: {
  session: PracticeSession;
  question: Question;
  heading: RefObject<View | null>;
  changeAndFocus: ChangeAndFocus;
}) {
  const t = useT();
  const feedback = useRef<View>(null);
  const chosen = answers[position];
  const isLast = position === answers.length - 1;
  const from = useDirection(position);

  const goTo = (to: number) => () =>
    firstTap(() => changeAndFocus(() => goToPracticeQuestion(to), heading));

  function handleChoose(index: number) {
    const isRight = index === question.correctIndex;
    void vibrate(isRight ? "right" : "wrong");
    changeAndFocus(
      () => {
        answerPracticeQuestion(index);
        recordPracticeAnswer(question.id, isRight);
        markPractice();
      },
      feedback,
      "stay", // QuestionView scrolls to the solution
    );
  }

  return (
    <Screen
      bar={
        <StepButtons
          onPrevious={position > 0 ? goTo(position - 1) : undefined}
          onNext={goTo(position + 1)}
          nextLabel={isLast ? t("pages.practice.finish") : undefined}
        />
      }
    >
      <QuestionTools question={question} canSave />
      <SlideIn key={position} from={from}>
        <QuestionView
          question={question}
          label={t("question.position", { number: position + 1, total: answers.length })}
          labelRef={heading}
          hasOwnToggle={false}
          {...(chosen === null ? { onChoose: handleChoose } : { chosen })}
          feedback={
            chosen !== null && (
              <AnswerFeedback question={question} chosen={chosen} feedbackRef={feedback} />
            )
          }
        />
      </SlideIn>
      {!isLast && (
        <SmallButton onPress={() => firstTap(() => changeAndFocus(endPracticeSession, heading))}>
          {t("pages.practice.end")}
        </SmallButton>
      )}
    </Screen>
  );
}
