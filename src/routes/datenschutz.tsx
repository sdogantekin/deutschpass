import type { MetaArgs } from "react-router";
import { LegalSection } from "../components/legal-section";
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
      <PageHeading>
        <MarkGerman>{t("pages.datenschutz.heading")}</MarkGerman>
      </PageHeading>
      <p className="mt-4 text-muted">
        {t("pages.datenschutz.updated")}{" "}
        <time dateTime="2026-12-25">{t("pages.datenschutz.date")}</time>
      </p>
      <LegalSection name="datenschutz.sections.summary" />
      <LegalSection name="datenschutz.sections.controller" />
      <LegalSection name="datenschutz.sections.hosting" />
      <LegalSection name="datenschutz.sections.storage" />
      <LegalSection name="datenschutz.sections.analytics" />
      <LegalSection name="datenschutz.sections.rights" />
      <LegalSection name="datenschutz.sections.changes" />
    </>
  );
}
