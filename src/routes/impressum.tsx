import type { MetaArgs } from "react-router";
import { LegalSection } from "../components/legal-section";
import { MarkGerman } from "../components/mark-german";
import { PageHeading } from "../components/page-heading";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "impressum");
}

export default function Impressum() {
  const t = useT();

  return (
    <>
      <PageHeading>
        <MarkGerman>{t("pages.impressum.heading")}</MarkGerman>
      </PageHeading>
      <LegalSection name="impressum.sections.owner" />
      <LegalSection name="impressum.sections.contact" />
      <LegalSection name="impressum.sections.responsible" />
      <LegalSection name="impressum.sections.independent" />
    </>
  );
}
