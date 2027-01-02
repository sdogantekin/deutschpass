import { useRef, useState } from "react";
import type { View } from "react-native";
import { pause, silence, useSilenceAfter } from "../audio";
import { rightOption, type B1Text } from "../../../src/b1/text";
import { firstTap } from "../first-tap";
import { vibrate } from "../haptics";
import { useDirection } from "../movement";
import { isScreenReaderOn } from "../screen-reader";
import { useChangeAndFocus } from "../scroll";
import { TextQuestionView } from "./text-question";
import { TextResult } from "./text-result";
import { TextStart } from "./text-start";

const START = -1;

/** A text, its questions, and the result. Nothing of it is saved. */
export function TextSession({ text }: { text: B1Text }) {
  const { slug, questions } = text;
  const [position, setPosition] = useState(START);
  const [answers, setAnswers] = useState<string[]>([]);
  const [isSlow, setSlow] = useState(false);
  const heading = useRef<View>(null); // of what is on the screen
  const feedback = useRef<View>(null);
  const changeAndFocus = useChangeAndFocus();
  const from = useDirection(position);
  useSilenceAfter(slug);

  function show(next: number) {
    firstTap(() => {
      // The text may go on with the next question, but not together with a screen reader.
      if (next === questions.length) silence();
      else if (isScreenReaderOn()) pause();
      changeAndFocus(() => setPosition(next), heading, "top");
    });
  }
  const sound = { isSlow, onSlow: setSlow };

  function handleAnswer(answer: string) {
    firstTap(() =>
      changeAndFocus(
        () => {
          setAnswers([...answers, answer]);
          void vibrate(answer === rightOption(questions[position]) ? "right" : "wrong");
        },
        feedback,
        "stay", // TextQuestionView scrolls to the solution
      ),
    );
  }

  function handleAgain() {
    silence();
    setAnswers([]);
    setPosition(START);
  }

  if (position === START) {
    return <TextStart text={text} sound={sound} headingRef={heading} onStart={() => show(0)} />;
  }
  if (position === questions.length) {
    return (
      <TextResult
        text={text}
        answers={answers}
        sound={sound}
        headingRef={heading}
        onAgain={() => changeAndFocus(handleAgain, heading, "top")}
      />
    );
  }
  return (
    <TextQuestionView
      key={position} // so that nothing is left of the last one
      text={text}
      position={position}
      answer={answers.at(position)}
      from={position === 0 ? 0 : from}
      sound={sound}
      headingRef={heading}
      feedbackRef={feedback}
      onAnswer={handleAnswer}
      onNext={() => show(position + 1)}
    />
  );
}
