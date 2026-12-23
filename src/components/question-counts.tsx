import { useCatalog } from "../citizenship/catalog";
import type { Question, StateCode } from "../citizenship/question";
import { questionsFor } from "../citizenship/questions";
import { useT } from "../i18n";
import { useProgress } from "../progress";
import { CatalogStatus } from "./catalog-status";

/** How many questions there are for the chosen state. */
export function QuestionCounts() {
  const progress = useProgress()?.progress;
  const catalog = useCatalog();
  const status =
    catalog.status === "ready" && !progress ? "loading" : catalog.status;

  // Only loading and errors are announced, not each new count.
  return (
    <>
      <div role="status">
        {status !== "ready" && <CatalogStatus status={status} />}
      </div>
      {catalog.status === "ready" && progress && (
        <Counts questions={catalog.questions} state={progress.state} />
      )}
    </>
  );
}

function Counts({
  questions,
  state,
}: {
  questions: Question[];
  state: StateCode | null;
}) {
  const t = useT();
  const available = questionsFor(questions, state);
  const general = available.filter(({ scope }) => scope === "general").length;

  return (
    <>
      <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2">
        <dt>{t("pages.test.questions.general")}</dt>
        <dd className="text-right font-bold">{general}</dd>
        {state && (
          <>
            <dt>{t(`states.${state}`)}</dt>
            <dd className="text-right font-bold">
              {available.length - general}
            </dd>
          </>
        )}
      </dl>
      {!state && (
        <p className="mt-2 text-muted">{t("pages.test.questions.noState")}</p>
      )}
    </>
  );
}
