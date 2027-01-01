import { Exam } from "../src/components/exam";
import { WithQuestions } from "../src/components/with-questions";

export default function ExamScreen() {
  return (
    <WithQuestions>
      {(catalog, progress) => <Exam catalog={catalog} progress={progress} />}
    </WithQuestions>
  );
}
