import { Link, useLocation, type MetaArgs } from "react-router";
import { useCatalog } from "../citizenship/catalog";
import { CatalogStatus } from "../components/catalog-status";
import { PageHeading } from "../components/page-heading";
import { StudyQuestions } from "../components/study-questions";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { pageMeta } from "../lib/page-meta";
import { useProgress } from "../progress";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "study");
}

export default function TestStudy() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const progress = useProgress()?.progress;
  const catalog = useCatalog();
  const status =
    catalog.status === "ready" && !progress ? "loading" : catalog.status;

  return (
    <>
      <PageHeading>{t("pages.study.heading")}</PageHeading>
      <Link
        to={`/${language}/test`}
        className="mt-1 inline-flex min-h-11 items-center text-link underline underline-offset-4"
      >
        {t("pages.study.settings")}
      </Link>
      {/* The height keeps the footer from jumping when the question appears. */}
      <div className={status === "loading" ? "mt-6 min-h-dvh" : "mt-6"}>
        <div role="status">
          {status !== "ready" && <CatalogStatus status={status} />}
        </div>
        {catalog.status === "ready" && progress && (
          <StudyQuestions catalog={catalog.questions} progress={progress} />
        )}
      </div>
    </>
  );
}
