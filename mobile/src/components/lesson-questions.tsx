import { useEffect, useRef } from "react";
import type { View } from "react-native";
import { completeTip } from "../../../src/b1/actions";
import type { Tip } from "../../../src/b1/tip";
import { isRight, praiseFor } from "../../../src/b1/tip-answer";
import {
  answerTipExercise,
  leaveTipExercises,
  nextTipExercise,
  startTipSession,
  type TipSession,
} from "../../../src/b1/tip-session";
import { firstTap } from "../first-tap";
import { vibrate } from "../haptics";
import { useDirection } from "../movement";
import { markPractice } from "../reminder";
import { useChangeAndFocus } from "../scroll";
import { LessonExercise } from "./lesson-exercise";
import { LessonResult } from "./lesson-result";

/** The questions of a mini lesson, then their result. */
export function LessonQuestions({ tip, session }: { tip: Tip; session: TipSession }) {
  const { slug, exercises } = tip;
  const { position, answers } = session;
  const changeAndFocus = useChangeAndFocus();
  const heading = useRef<View>(null); // of the exercise or the result
  const feedback = useRef<View>(null);
  const from = useDirection(position);

  // A round that is not over goes on later. An old result does not come back.
  useEffect(() => leaveTipExercises, []);

  const handleAnswer = (answer: string) =>
    firstTap(() =>
      changeAndFocus(
        () => {
          if (!answerTipExercise(answer)) return;
          void vibrate(isRight(exercises[position], answer) ? "right" : "wrong");
          if (position < exercises.length - 1) return;
          completeTip(slug, praiseFor(tip, [...answers, answer]) === "few");
          markPractice(); // also a repeated round
        },
        feedback,
        "stay", // LessonExercise scrolls to the solution
      ),
    );

  const exercise = exercises[position];
  if (!exercise) {
    return (
      <LessonResult
        tip={tip}
        answers={answers}
        headingRef={heading}
        onAgain={() =>
          firstTap(() =>
            changeAndFocus(() => startTipSession(slug, exercises.length), heading, "top"),
          )
        }
      />
    );
  }
  return (
    <LessonExercise
      key={exercise.id} // so that nothing is left of the last one
      exercise={exercise}
      position={position}
      total={exercises.length}
      answer={answers.at(position)}
      from={Math.max(from, 0)} // a new round starts without a movement
      headingRef={heading}
      feedbackRef={feedback}
      onAnswer={handleAnswer}
      onNext={() => firstTap(() => changeAndFocus(nextTipExercise, heading, "top"))}
    />
  );
}
