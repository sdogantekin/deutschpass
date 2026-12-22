import type { MetaArgs } from "react-router";
import { MarkGerman } from "../components/mark-german";
import { PageHeading } from "../components/page-heading";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "about");
}

export default function About() {
  const t = useT();

  return (
    <>
      <PageHeading>{t("pages.about.heading")}</PageHeading>
      <div className="mt-4 space-y-4">
        <p>{t("pages.about.intro")}</p>
        <p>
          <MarkGerman>{t("pages.about.modules")}</MarkGerman>
        </p>
        <p className="font-bold">{t("pages.about.status")}</p>
      </div>
      <section className="mt-8 space-y-4">
        <h2 className="text-xl font-bold">{t("pages.about.notesHeading")}</h2>
        <p>{t("disclaimers.independence")}</p>
        <p>{t("disclaimers.translations")}</p>
      </section>
    </>
  );
}
