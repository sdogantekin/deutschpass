import { useLocation } from "react-router";
import { useCatalog } from "../citizenship/catalog";
import { GENERAL_COUNT, PASS_SCORE, STATE_COUNT } from "../citizenship/exam";
import type { Question } from "../citizenship/question";
import {
  accuracyPercent,
  countAnswered,
  statsOf,
} from "../citizenship/stats";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { useProgress, type Progress } from "../progress";
import { ButtonLink } from "./button-link";
import { CatalogStatus } from "./catalog-status";
import { ExamAverage } from "./exam-average";

/** Answered questions, accuracy, and readiness. */
export function TestProgress() {
  const t = useT();
  const progress = useProgress()?.progress;
  if (!progress) return null;

  const { attempts } = progress;
  const hasExams = attempts.length > 0;

  return (
    <section className="mt-10 wrap-break-word">
      <h2 className="text-xl font-bold">{t("progress.heading")}</h2>
      {!hasExams && countAnswered(progress) === 0 ? (
        <p className="mt-2">{t("progress.empty")}</p>
      ) : (
        <>
          <p className="mt-2 text-muted">{t("progress.counted")}</p>
          <Scopes progress={progress} />
          <h3 className="mt-6 text-lg font-bold">{t("progress.exams")}</h3>
          <div className="mt-1 space-y-2">
            {hasExams ? (
              <>
                <ExamAverage attempts={attempts} />
                <p className="text-muted">
                  {t("pages.results.rule", {
                    pass: PASS_SCORE,
                    total: GENERAL_COUNT + STATE_COUNT,
                  })}
                </p>
                <ButtonLink page="results">{t("progress.toResults")}</ButtonLink>
              </>
            ) : (
              <p>{t("progress.noExams")}</p>
            )}
          </div>
        </>
      )}
    </section>
  );
}

/** Needs the questions, unlike the rest of the progress. */
function Scopes({ progress: { state, results } }: { progress: Progress }) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const catalog = useCatalog();

  // Only loading and errors are announced, not the numbers.
  return (
    <div className="mt-4">
      <div role="status">
        {catalog.status !== "ready" && <CatalogStatus status={catalog.status} />}
      </div>
      {catalog.status === "ready" && (
        <div className="grid gap-x-4 gap-y-6 sm:grid-cols-2">
          <ScopeProgress
            name={t("pages.study.scopes.general")}
            questions={catalog.questions.filter(
              ({ scope }) => scope === "general",
            )}
            results={results}
          />
          {state && (
            <ScopeProgress
              name={t(`states.${state}`)}
              nameLang={language === "tr" ? "de" : undefined} // the Turkish texts use the German names
              questions={catalog.questions.filter(
                (question) => question.state === state,
              )}
              results={results}
            />
          )}
        </div>
      )}
    </div>
  );
}

function ScopeProgress({
  name,
  nameLang,
  questions,
  results,
}: {
  name: string;
  nameLang?: string;
  questions: Question[];
  results: Progress["results"];
}) {
  const t = useT();
  const { total, seen, correct, wrong } = statsOf(questions, results);
  const percent = accuracyPercent(correct, wrong);

  return (
    <div>
      <h3 lang={nameLang} className="text-lg font-bold">
        {name}
      </h3>
      <p className="mt-1">{t("progress.answered", { number: seen, total })}</p>
      {percent !== null && (
        <p>
          {t("progress.accuracy", { percent, correct, total: correct + wrong })}
        </p>
      )}
    </div>
  );
}
