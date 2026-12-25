import type { MetaArgs } from "react-router";
import { DoubleClickGuard } from "../components/double-click-guard";
import { Exam } from "../components/exam";
import { PageHeading } from "../components/page-heading";
import { PagePath } from "../components/page-path";
import { WithQuestions } from "../components/with-questions";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "exam");
}

export default function TestExam() {
  const t = useT();

  return (
    <>
      <PagePath section="test" />
      <PageHeading>{t("pages.exam.heading")}</PageHeading>
      <div className="mt-4">
        <WithQuestions>
          {(catalog, progress) => (
            <DoubleClickGuard>
              <Exam catalog={catalog} progress={progress} />
            </DoubleClickGuard>
          )}
        </WithQuestions>
      </div>
    </>
  );
}
