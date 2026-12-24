import { useLocation } from "react-router";
import type { Question } from "../citizenship/question";
import {
  accuracyPercent,
  countAnswered,
  statsOf,
} from "../citizenship/stats";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import type { Progress } from "../progress";
import { ExamAverage } from "./exam-average";

/** Answered questions, accuracy, and readiness. */
export function TestProgress({
  catalog,
  progress,
}: {
  catalog: Question[];
  progress: Progress;
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const { attempts, results, state } = progress;
  const hasExams = attempts.length > 0;

  return (
    <section className="wrap-break-word">
      <h2 className="text-xl font-bold">{t("progress.heading")}</h2>
      {!hasExams && countAnswered(progress) === 0 ? (
        <p className="mt-2">{t("progress.empty")}</p>
      ) : (
        <>
          <div className="mt-4 grid gap-x-4 gap-y-6 sm:grid-cols-2">
            <ScopeProgress
              name={t("pages.study.scopes.general")}
              questions={catalog.filter(({ scope }) => scope === "general")}
              results={results}
            />
            {state && (
              <ScopeProgress
                name={t(`states.${state}`)}
                nameLang={language === "tr" ? "de" : undefined} // the Turkish texts use the German names
                questions={catalog.filter((question) => question.state === state)}
                results={results}
              />
            )}
          </div>
          {/* The score of a single exam is at the top of the page. */}
          {attempts.length !== 1 && (
            <>
              <h3 className="mt-6 text-lg font-bold">{t("progress.exams")}</h3>
              <div className="mt-1">
                {hasExams ? (
                  <ExamAverage attempts={attempts} />
                ) : (
                  <p>{t("progress.noExams")}</p>
                )}
              </div>
            </>
          )}
        </>
      )}
    </section>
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
      {percent !== null && <p>{t("progress.accuracy", { percent })}</p>}
    </div>
  );
}
