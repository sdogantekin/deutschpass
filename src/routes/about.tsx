import type { MetaArgs } from "react-router";
import { BackLink } from "../components/back-link";
import { MarkGerman } from "../components/mark-german";
import { PageHeading } from "../components/page-heading";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";

// Both are recorded in docs/sources.md.
const BAMF_URL =
  "https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/Einbuergerung/einbuergerung-node.html";
const CATALOG_URL =
  "https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.html";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "about");
}

export default function About() {
  const t = useT();

  return (
    <>
      <BackLink to="home" />
      <PageHeading>{t("pages.about.heading")}</PageHeading>
      <div className="mt-4 space-y-4">
        <p>{t("pages.about.intro")}</p>
        <p>
          <MarkGerman>{t("pages.about.modules")}</MarkGerman>
        </p>
      </div>
      <section className="mt-8 space-y-4">
        <h2 className="text-xl font-bold">
          {t("pages.about.requirementsHeading")}
        </h2>
        <p>{t("pages.about.requirements")}</p>
        <p>
          <a
            href={BAMF_URL}
            hrefLang="de"
            className="inline-flex min-h-11 items-center text-link underline underline-offset-4"
          >
            {t("pages.about.bamf")}
          </a>
        </p>
      </section>
      <section className="mt-8 space-y-4">
        <h2 className="text-xl font-bold">{t("pages.about.sourceHeading")}</h2>
        <p>{t("pages.about.source")}</p>
        <p>
          <a
            href={CATALOG_URL}
            lang="de"
            className="inline-block min-h-11 py-2 wrap-anywhere text-link underline underline-offset-4"
          >
            {t("pages.about.sourceTitle")}
          </a>
        </p>
      </section>
      <section className="mt-8 space-y-4">
        <h2 className="text-xl font-bold">{t("pages.about.notesHeading")}</h2>
        <p>{t("disclaimers.independence")}</p>
        <p>{t("disclaimers.translations")}</p>
      </section>
    </>
  );
}
