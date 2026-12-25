import { useLocation } from "react-router";
import { countUnanswered, isTimeOver } from "../citizenship/attempt";
import { isPassed, PASS_SCORE } from "../citizenship/exam";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { formatDate, formatTime } from "../lib/format-time";
import type { ExamAttempt } from "../progress";
import { Celebration } from "./celebration";

export function AttemptSummary({ attempt }: { attempt: ExamAttempt }) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const { score, state, startedAt, durationSec } = attempt;
  const total = attempt.questionIds.length;
  const unanswered = countUnanswered(attempt);
  const passed = isPassed(score);
  const rows: {
    label: "wrong" | "unanswered" | "duration" | "date" | "state";
    value: string | number;
    lang?: string;
  }[] = [
    { label: "wrong", value: total - score - unanswered },
    { label: "unanswered", value: unanswered },
    { label: "duration", value: formatTime(durationSec) },
    { label: "date", value: formatDate(startedAt, language) },
    {
      label: "state",
      value: t(`states.${state}`),
      lang: language === "tr" ? "de" : undefined, // the Turkish texts use the German names
    },
  ];

  return (
    <section className="relative">
      <Celebration occasion={`exam ${startedAt}`} />
      {isTimeOver(attempt) && (
        <p className="mb-3">{t("pages.results.timeOver")}</p>
      )}
      <h2
        className={`flex items-center gap-2 text-2xl font-bold wrap-anywhere ${passed ? "text-correct" : "text-wrong"}`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className="size-7 shrink-0 fill-none stroke-current stroke-3"
        >
          <path d={passed ? "M3 11l5 5 9-12" : "M4 4l12 12M16 4L4 16"} />
        </svg>
        {t(passed ? "pages.results.passed" : "pages.results.failed")}
      </h2>
      <p className="mt-2 text-xl font-bold">
        {t("pages.results.score", { score, total })}
      </p>
      <p className="mt-2 text-muted">
        {t("pages.results.rule", { pass: PASS_SCORE })}
      </p>
      {/* A long value moves below its label, so that large text stays readable. */}
      <dl className="mt-4 max-w-md space-y-2">
        {rows.map(({ label, value, lang }) => (
          <div key={label} className="flex flex-wrap justify-between gap-x-4">
            <dt>{t(`pages.results.${label}`)}</dt>
            <dd lang={lang} className="min-w-0 font-bold">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
