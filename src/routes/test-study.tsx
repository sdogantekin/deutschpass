import type { MetaArgs } from "react-router";
import { BackLink } from "../components/back-link";
import { PageHeading } from "../components/page-heading";
import { SettingsLink } from "../components/settings-link";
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
      <BackLink to="test" />
      <PageHeading>{t("pages.study.heading")}</PageHeading>
      <div className="mt-1 mb-6">
        <SettingsLink />
      </div>
      <WithQuestions>
        {(catalog, progress) => (
          <StudyQuestions catalog={catalog} progress={progress} />
        )}
      </WithQuestions>
    </>
  );
}
