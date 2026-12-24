import type { MetaArgs } from "react-router";
import { BackLink } from "../components/back-link";
import { DoubleClickGuard } from "../components/double-click-guard";
import { PageHeading } from "../components/page-heading";
import { Practice } from "../components/practice";
import { WithQuestions } from "../components/with-questions";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "practice");
}

export default function TestPractice() {
  const t = useT();

  return (
    <>
      <BackLink to="test" />
      <PageHeading>{t("pages.practice.heading")}</PageHeading>
      <div className="mt-4">
        <WithQuestions>
          {(catalog, progress) => (
            <DoubleClickGuard minGapMs={400}>
              <Practice catalog={catalog} progress={progress} />
            </DoubleClickGuard>
          )}
        </WithQuestions>
      </div>
    </>
  );
}
