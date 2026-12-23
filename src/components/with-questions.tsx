import type { ReactNode } from "react";
import { useCatalog } from "../citizenship/catalog";
import type { Question } from "../citizenship/question";
import { useProgress, type Progress } from "../progress";
import { CatalogStatus } from "./catalog-status";

/** Shows its content once the questions and the progress are there. */
export function WithQuestions({
  children,
}: {
  children: (catalog: Question[], progress: Progress) => ReactNode;
}) {
  const progress = useProgress()?.progress;
  const catalog = useCatalog();
  const status =
    catalog.status === "ready" && !progress ? "loading" : catalog.status;

  // The height keeps the footer from jumping when the content appears.
  return (
    <div className={status === "loading" ? "min-h-dvh" : undefined}>
      <div role="status">
        {status !== "ready" && <CatalogStatus status={status} />}
      </div>
      {catalog.status === "ready" &&
        progress &&
        children(catalog.questions, progress)}
    </div>
  );
}
