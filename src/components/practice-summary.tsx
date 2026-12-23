import type { Ref } from "react";
import {
  summaryOf,
  type PracticeSession,
} from "../citizenship/practice-session";
import type { Question } from "../citizenship/question";
import { useT } from "../i18n";
import { ButtonLink } from "./button-link";

const ROWS = ["correct", "wrong", "unanswered"] as const;

export function PracticeSummary({
  catalog,
  session,
  headingRef,
  onRestart,
}: {
  catalog: Question[];
  session: PracticeSession;
  headingRef: Ref<HTMLHeadingElement>;
  onRestart: () => void;
}) {
  const t = useT();
  const summary = summaryOf(session, catalog);

  return (
    <>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-4 text-xl font-bold outline-none"
      >
        {t("pages.practice.summary.heading")}
      </h2>
      <dl className="mt-4 grid max-w-md grid-cols-[1fr_auto] gap-x-4 gap-y-2">
        {ROWS.map((row) => (
          <div key={row} className="contents">
            <dt>{t(`pages.practice.summary.${row}`)}</dt>
            <dd className="text-right font-bold">{summary[row]}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={onRestart}
        className="mt-6 min-h-12 w-full rounded-xl border-2 border-link px-6 font-bold text-link sm:w-auto"
      >
        {t("pages.practice.restart")}
      </button>
      <div className="flex flex-col sm:items-start">
        <ButtonLink page="review">{t("pages.practice.toReview")}</ButtonLink>
      </div>
    </>
  );
}
