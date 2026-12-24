import type { MetaArgs } from "react-router";
import { DoubleClickGuard } from "../components/double-click-guard";
import { PageHeading } from "../components/page-heading";
import { PagePath } from "../components/page-path";
import { Review } from "../components/review";
import { WithQuestions } from "../components/with-questions";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "review");
}

export default function TestReview() {
  const t = useT();

  return (
    <>
      <PagePath section="test" />
      <PageHeading>{t("pages.review.heading")}</PageHeading>
      <div className="mt-4">
        <WithQuestions>
          {(catalog, progress) => (
            <DoubleClickGuard>
              <Review catalog={catalog} progress={progress} />
            </DoubleClickGuard>
          )}
        </WithQuestions>
      </div>
    </>
  );
}
