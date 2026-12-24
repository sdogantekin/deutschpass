import { useRef } from "react";
import { useLocation } from "react-router";
import { mistakesOf } from "../citizenship/attempt";
import { activeContentLanguage } from "../citizenship/content-language";
import { selectPractice } from "../citizenship/practice";
import type { Question } from "../citizenship/question";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { changeAndFocus } from "../lib/change-and-focus";
import { isFirstClick } from "../lib/double-click";
import type { Progress } from "../progress";
import { AttemptSummary } from "./attempt-summary";
import { ButtonLink } from "./button-link";
import { ExamHistory } from "./exam-history";
import { MistakeList } from "./mistake-list";
import { TestProgress } from "./test-progress";

/** The newest attempt in detail, the progress, then all attempts (D17, D48). */
export function Results({
  catalog,
  progress,
}: {
  catalog: Question[];
  progress: Progress;
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const history = useRef<HTMLHeadingElement>(null);
  const newest = progress.attempts.at(-1);

  if (!newest) {
    return (
      <>
        <TestProgress catalog={catalog} progress={progress} />
        <ButtonLink page="exam">{t("pages.results.toExam")}</ButtonLink>
      </>
    );
  }
  const { wrong, unanswered } = mistakesOf(newest, catalog);
  // As on the review page. Since this exam, its mistakes may have left the list.
  const canReview =
    selectPractice(
      catalog,
      progress,
      { scope: "mixed", filter: "wrong", order: "sequential" },
      Math.random,
    ).length > 0;
  const contentLanguage = activeContentLanguage(
    progress.contentLanguage,
    language,
  );

  return (
    <div className="space-y-8 wrap-break-word">
      <AttemptSummary attempt={newest} />
      <section>
        <h2 className="text-xl font-bold">{t("pages.results.next")}</h2>
        <div className="flex flex-wrap gap-x-6">
          {canReview && (
            <ButtonLink page="review">{t("pages.results.review")}</ButtonLink>
          )}
          <ButtonLink page="practice">
            {t("pages.results.practice")}
          </ButtonLink>
          <ButtonLink page="exam">{t("pages.results.newExam")}</ButtonLink>
        </div>
        <button
          type="button"
          onClick={(event) =>
            isFirstClick(event) && changeAndFocus(() => {}, history)
          }
          className="mt-3 min-h-11 text-link underline underline-offset-4"
        >
          {t("pages.results.toHistory")}
        </button>
      </section>
      <TestProgress catalog={catalog} progress={progress} />
      {newest.score === newest.questionIds.length && (
        <p>{t("pages.results.allCorrect")}</p>
      )}
      <MistakeList
        heading={t("pages.results.wrong")}
        mistakes={wrong}
        total={newest.questionIds.length}
        contentLanguage={contentLanguage}
      />
      <MistakeList
        heading={t("pages.results.unanswered")}
        mistakes={unanswered}
        total={newest.questionIds.length}
        contentLanguage={contentLanguage}
      />
      <ExamHistory attempts={progress.attempts} headingRef={history} />
    </div>
  );
}
