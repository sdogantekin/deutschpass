import { Results } from "../../../src/components/results";
import { WithQuestions } from "../../../src/components/with-questions";

export default function ResultsScreen() {
  return (
    <WithQuestions>
      {(catalog, progress) => <Results catalog={catalog} progress={progress} />}
    </WithQuestions>
  );
}
