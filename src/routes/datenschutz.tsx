import type { MetaArgs } from "react-router";
import { BackLink } from "../components/back-link";
import { LegalPlaceholder } from "../components/legal-placeholder";
import { MarkGerman } from "../components/mark-german";
import { PageHeading } from "../components/page-heading";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "datenschutz");
}

export default function Datenschutz() {
  const t = useT();

  return (
    <>
      <BackLink to="home" />
      <PageHeading>
        <MarkGerman>{t("pages.datenschutz.heading")}</MarkGerman>
      </PageHeading>
      <LegalPlaceholder
        sections={[
          t("pages.datenschutz.sections.controller"),
          t("pages.datenschutz.sections.hosting"),
          t("pages.datenschutz.sections.browserStorage"),
          t("pages.datenschutz.sections.analytics"),
          t("pages.datenschutz.sections.rights"),
        ]}
      />
    </>
  );
}
