import type { MouseEvent, ReactNode } from "react";
import { Link, useLocation, type MetaArgs } from "react-router";
import { closePracticeSession } from "../citizenship/practice-session";
import { countAnswered, countWrong } from "../citizenship/stats";
import { BackLink } from "../components/back-link";
import { ButtonLink } from "../components/button-link";
import { MainLink } from "../components/main-link";
import { PageHeading } from "../components/page-heading";
import { ProgressBar } from "../components/progress-bar";
import { RunningExamNote } from "../components/running-exam-note";
import { StateLine } from "../components/state-line";
import { questionTotal } from "../content-facts";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { opensHere } from "../lib/double-click";
import { pageMeta } from "../lib/page-meta";
import { takeStartRequest } from "../lib/start-request";
import { useProgress } from "../progress";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "test");
}

export default function Test() {
  const t = useT();
  const progress = useProgress()?.progress;
  const wrong = progress ? countWrong(progress) : 0;

  return (
    <>
      <BackLink to="home" />
      <PageHeading>{t("pages.test.heading")}</PageHeading>
      <p lang="de" className="mt-1 text-muted">
        {t("pages.test.german")}
      </p>
      <PracticeBox />
      {/* Next to the exam, which needs it. Practice works without (D52). */}
      <div className="mt-4">
        <StateLine />
      </div>
      <ul className="mt-4 divide-y-2 divide-line rounded-2xl border-2 border-line bg-card">
        <Row page="exam" name={t("pages.test.exam.name")}>
          <span className="block text-muted">{t("pages.test.exam.text")}</span>
          <RunningExamNote />
        </Row>
        <Row page="study" name={t("pages.study.heading")} />
        <Row page="review" name={t("pages.review.heading")}>
          {wrong > 0 && <strong>{t("pages.test.wrong", { number: wrong })}</strong>}
        </Row>
      </ul>
    </>
  );
}

/** How far the user is, and one button that goes on at once. */
function PracticeBox() {
  const t = useT();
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
    // With large text on a small phone, the space at the sides does not grow.
    <div className="mt-4 rounded-2xl border-2 border-line bg-card px-[min(1.25rem,6.25vw)] py-5">
      {/* The numbers are not known before the progress is loaded. */}
      <p className={`text-lg font-bold wrap-anywhere ${progress ? "" : "invisible"}`}>
        {t("pages.test.answered", { number: answered, total })}
      </p>
      <ProgressBar value={answered} max={total} />
      <MainLink to="practice">
        {t(answered > 0 ? "pages.test.continue" : "pages.test.start")}
      </MainLink>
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
