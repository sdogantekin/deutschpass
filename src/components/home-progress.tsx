import { Link, useLocation } from "react-router";
import { countAnswered } from "../citizenship/stats";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { useProgress } from "../progress";
import { ExamAverage } from "./exam-average";

/**
 * Nothing until there is progress. It must not load the questions (D23), so it
 * has no totals.
 */
export function HomeProgress() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const progress = useProgress()?.progress;
  if (!progress) return null;

  const answered = countAnswered(progress);
  if (answered === 0 && progress.attempts.length === 0) return null;

  return (
    <section className="mt-10 min-w-0 flex-1 space-y-2 wrap-break-word">
      <h2 className="text-xl font-bold">{t("pages.home.progress.heading")}</h2>
      <p>{t("pages.home.progress.answered", { number: answered })}</p>
      <ExamAverage attempts={progress.attempts} />
      <Link
        to={`/${language}/test`}
        className="inline-flex min-h-11 items-center text-link underline underline-offset-4"
      >
        {t("pages.home.progress.more")}
      </Link>
    </section>
  );
}
