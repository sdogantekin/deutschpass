import { PracticeChoice } from "../src/components/practice-choice";
import { WithQuestions } from "../src/components/with-questions";

export default function PracticeChoiceScreen() {
  return (
    <WithQuestions>
      {(catalog, progress) => <PracticeChoice catalog={catalog} progress={progress} />}
    </WithQuestions>
  );
}
