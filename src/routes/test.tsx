import type { MouseEvent, ReactNode } from "react";
import { Link, useLocation, type MetaArgs } from "react-router";
import { closePracticeSession } from "../citizenship/practice-session";
import { countAnswered, countToReview } from "../citizenship/stats";
import { BackLink } from "../components/back-link";
import { ButtonLink } from "../components/button-link";
import { PageHeading } from "../components/page-heading";
import { ProgressBar } from "../components/progress-bar";
import { RunningExamNote } from "../components/running-exam-note";
import { StateLine } from "../components/state-line";
import { questionTotal } from "../content-facts";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { opensHere } from "../lib/double-click";
import { pageMeta } from "../lib/page-meta";
import { requestStart, takeStartRequest } from "../lib/start-request";
import { useProgress } from "../progress";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "test");
}

export default function Test() {
  const t = useT();
  const progress = useProgress()?.progress;
  const toReview = progress ? countToReview(progress) : 0;

  return (
    <>
      <BackLink to="home" />
      <PageHeading>{t("pages.test.heading")}</PageHeading>
      <p lang="de" className="mt-1 text-muted">
        {t("pages.test.german")}
      </p>
      <div className="mt-2">
        <StateLine />
      </div>
      <PracticeBox />
      <ul className="mt-6 divide-y-2 divide-line rounded-2xl border-2 border-line bg-card">
        <Row page="exam" name={t("pages.test.exam.name")}>
          <span className="block text-muted">{t("pages.test.exam.text")}</span>
          <RunningExamNote />
        </Row>
        <Row page="study" name={t("pages.study.heading")} />
        <Row page="review" name={t("pages.review.heading")}>
          {toReview > 0 && <strong>{toReview}</strong>}
        </Row>
      </ul>
    </>
  );
}

/** How far the user is, and one button that goes on at once. */
function PracticeBox() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const progress = useProgress()?.progress;
  const answered = progress ? countAnswered(progress) : 0;
  const total = questionTotal(progress?.state ?? null);
  const hasResults = answered > 0 || !!progress?.attempts.length;

  /** To the start screen. All answers of a running session are saved already. */
  function handleChoose(event: MouseEvent) {
    if (!opensHere(event)) return;
    takeStartRequest("practice"); // of a click on the main button just before
    closePracticeSession();
  }

  return (
    <div className="mt-4 rounded-2xl border-2 border-line bg-card p-5">
      {/* The numbers are not known before the progress is loaded. */}
      <p className={`text-lg font-bold ${progress ? "" : "invisible"}`}>
        {t("pages.test.answered", { number: answered, total })}
      </p>
      <ProgressBar value={answered} max={total} />
      <Link
        to={`/${language}/test/practice`}
        // So that the button reacts at once, also on a slow connection.
        prefetch="render"
        onClick={(event) => opensHere(event) && requestStart("practice")}
        className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-xl border-2 border-link bg-link px-6 py-2 text-center font-bold text-page sm:w-auto"
      >
        {t(answered > 0 ? "pages.test.continue" : "pages.test.start")}
      </Link>
      <div className="-mb-3 flex flex-wrap gap-x-6">
        {answered > 0 && (
          <ButtonLink page="practice" quiet onClick={handleChoose}>
            {t("pages.test.choose")}
          </ButtonLink>
        )}
        {hasResults && (
          <ButtonLink page="results" quiet>
            {t("pages.test.toResults")}
          </ButtonLink>
        )}
      </div>
    </div>
  );
}

function Row({
  page,
  name,
  children,
}: {
  page: "exam" | "study" | "review";
  name: string;
  children?: ReactNode;
}) {
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <li>
      <Link
        to={`/${language}/test/${page}`}
        className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 px-5 py-3 wrap-anywhere"
      >
        <span className="font-bold text-link underline underline-offset-4">
          {name}
        </span>{" "}
        {children && <span>{children}</span>}
      </Link>
    </li>
  );
}
