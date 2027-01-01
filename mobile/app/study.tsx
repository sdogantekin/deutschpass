import { StudyQuestions } from "../src/components/study-questions";
import { WithQuestions } from "../src/components/with-questions";

export default function StudyScreen() {
  return (
    <WithQuestions>
      {(catalog, progress) => <StudyQuestions catalog={catalog} progress={progress} />}
    </WithQuestions>
  );
}
