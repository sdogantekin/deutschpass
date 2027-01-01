import type { ReactNode } from "react";
import { useCatalog } from "../../../src/citizenship/catalog";
import type { Question } from "../../../src/citizenship/question";
import { useProgress, type Progress } from "../../../src/progress";
import { ScrollProvider } from "../scroll";

/** Around a screen that needs all questions and the progress. */
export function WithQuestions({
  children,
}: {
  children: (catalog: Question[], progress: Progress) => ReactNode;
}) {
  const { questions } = useCatalog();
  const progress = useProgress()?.progress;

  return <ScrollProvider>{progress && children(questions, progress)}</ScrollProvider>;
}
