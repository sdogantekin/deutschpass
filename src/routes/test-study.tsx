import type { MetaArgs } from "react-router";
import { PageHeading } from "../components/page-heading";
import { PagePath } from "../components/page-path";
import { StudyQuestions } from "../components/study-questions";
import { WithQuestions } from "../components/with-questions";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "study");
}

export default function TestStudy() {
  const t = useT();

  return (
    <>
      <PagePath section="test" />
      <PageHeading>{t("pages.study.heading")}</PageHeading>
      <div className="mt-4">
        <WithQuestions>
          {(catalog, progress) => (
            <StudyQuestions catalog={catalog} progress={progress} />
          )}
        </WithQuestions>
      </div>
    </>
  );
}
