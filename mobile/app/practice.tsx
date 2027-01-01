import { Practice } from "../src/components/practice";
import { WithQuestions } from "../src/components/with-questions";

export default function PracticeScreen() {
  return (
    <WithQuestions>
      {(catalog, progress) => <Practice catalog={catalog} progress={progress} />}
    </WithQuestions>
  );
}
