import type { MetaArgs } from "react-router";
import { BackLink } from "../components/back-link";
import { LegalPlaceholder } from "../components/legal-placeholder";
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
      <BackLink to="home" />
      <PageHeading>
        <MarkGerman>{t("pages.impressum.heading")}</MarkGerman>
      </PageHeading>
      <LegalPlaceholder
        sections={[
          t("pages.impressum.sections.nameAndAddress"),
          t("pages.impressum.sections.contact"),
          t("pages.impressum.sections.responsible"),
        ]}
      />
    </>
  );
}
