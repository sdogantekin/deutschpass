import { Link, useLocation, type MetaArgs } from "react-router";
import { BackLink } from "../components/back-link";
import { MarkGerman } from "../components/mark-german";
import { PageHeading } from "../components/page-heading";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "b1");
}

export default function B1() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <>
      <BackLink to="home" />
      <PageHeading>
        <MarkGerman>{t("pages.b1.heading")}</MarkGerman>
      </PageHeading>
      <p className="mt-3 text-lg text-muted">{t("pages.b1.intro")}</p>
      <Link
        to={`/${language}/b1/cards`}
        onClickCapture={ignoreSecondClick}
        className="mt-8 block rounded-2xl border-2 border-line bg-card p-5 wrap-anywhere hover:border-link"
      >
        <h2 className="text-xl font-bold text-link underline underline-offset-4">
          {t("pages.cards.heading")}
        </h2>
        <p className="mt-3">{t("pages.b1.cards")}</p>
      </Link>
      <p className="mt-6 text-muted">{t("pages.b1.tipsLater")}</p>
    </>
  );
}
