import { Review } from "../../../src/components/review";
import { WithQuestions } from "../../../src/components/with-questions";

export default function ReviewScreen() {
  return (
    <WithQuestions>
      {(catalog, progress) => <Review catalog={catalog} progress={progress} />}
    </WithQuestions>
  );
}
