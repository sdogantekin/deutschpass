import type { MetaArgs } from "react-router";
import { Results } from "../components/results";
import { PageHeading } from "../components/page-heading";
import { PagePath } from "../components/page-path";
import { WithQuestions } from "../components/with-questions";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "results");
}

export default function TestResults() {
  const t = useT();

  return (
    <>
      <PagePath section="test" />
      <PageHeading>{t("pages.results.heading")}</PageHeading>
      <div className="mt-4">
        <WithQuestions>
          {(catalog, progress) => <Results catalog={catalog} progress={progress} />}
        </WithQuestions>
      </div>
    </>
  );
}
