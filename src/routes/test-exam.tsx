import { PrefetchPageLinks, useLocation, type MetaArgs } from "react-router";
import { DoubleClickGuard } from "../components/double-click-guard";
import { Exam } from "../components/exam";
import { PageHeading } from "../components/page-heading";
import { PagePath } from "../components/page-path";
import { WithQuestions } from "../components/with-questions";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "exam");
}

export default function TestExam() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <>
      <PagePath section="test" />
      <PageHeading>{t("pages.exam.heading")}</PageHeading>
      <div className="mt-4">
        <WithQuestions>
          {(catalog, progress) => (
            <>
              {/* So that an exam can also be finished without internet. Not only
                  from the start of the exam: if this fails, React Router
                  reloads the page, so it runs while the page is still new. */}
              <PrefetchPageLinks page={`/${language}/test/results`} />
              <DoubleClickGuard>
                <Exam catalog={catalog} progress={progress} />
              </DoubleClickGuard>
            </>
          )}
        </WithQuestions>
      </div>
    </>
  );
}
