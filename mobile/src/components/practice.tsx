import { useRef, useState, type RefObject } from "react";
import type { View } from "react-native";
import { recordPracticeAnswer } from "../../../src/citizenship/actions";
import {
  FIRST_OPTIONS,
  selectPractice,
  type PracticeOptions,
} from "../../../src/citizenship/practice";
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
import { BookmarkToggle } from "./bookmark-toggle";
import { TextButton } from "./button";
import { PracticeStart } from "./practice-start";
import { PracticeSummary } from "./practice-summary";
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
  // Here, so that a new practice starts with the options of the last one.
  const [options, setOptions] = useState<PracticeOptions>(FIRST_OPTIONS);

  function handleStart() {
    const ids = selectPractice(catalog, progress, options, Math.random);
    changeAndFocus(() => startPracticeSession(ids, progress.state), heading);
  }

  if (!session) {
    return (
      <PracticeStart
        catalog={catalog}
        progress={progress}
        options={options}
        onOptionsChange={setOptions}
        headingRef={heading}
        onStart={() => firstTap(handleStart)}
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
      <SlideIn key={position} from={from}>
        <QuestionView
          question={question}
          label={t("question.position", { number: position + 1, total: answers.length })}
          labelRef={heading}
          {...(chosen === null ? { onChoose: handleChoose } : { chosen })}
          feedback={
            chosen !== null && (
              <AnswerFeedback question={question} chosen={chosen} feedbackRef={feedback} />
            )
          }
        />
        <BookmarkToggle questionId={question.id} />
      </SlideIn>
      {!isLast && (
        <TextButton onPress={() => firstTap(() => changeAndFocus(endPracticeSession, heading))}>
          {t("pages.practice.end")}
        </TextButton>
      )}
    </Screen>
  );
}
