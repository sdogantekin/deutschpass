import type { MetaArgs } from "react-router";
import { MarkGerman } from "../components/mark-german";
import { PageHeading } from "../components/page-heading";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "test");
}

export default function Test() {
  const t = useT();

  return (
    <>
      <PageHeading>
        <MarkGerman>{t("pages.test.heading")}</MarkGerman>
      </PageHeading>
      <p className="mt-4 text-lg text-muted">{t("comingSoon")}</p>
    </>
  );
}
