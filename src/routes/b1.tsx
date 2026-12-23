import { Link, useLocation, type MetaArgs } from "react-router";
import { BackLink } from "../components/back-link";
import { CardsToday } from "../components/cards-today";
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
      <div className="relative mt-8 rounded-2xl border-2 border-line bg-card p-5 wrap-anywhere hover:border-link">
        <h2 className="text-xl font-bold">
          {/* The link covers the whole box, but its name is only the title. */}
          <Link
            to={`/${language}/b1/cards`}
            onClickCapture={ignoreSecondClick}
            className="text-link underline underline-offset-4 after:absolute after:inset-0"
          >
            {t("pages.cards.heading")}
          </Link>
        </h2>
        <p className="mt-3">{t("pages.b1.cards")}</p>
        <div className="mt-3 space-y-1">
          <CardsToday />
        </div>
      </div>
      <p className="mt-6 text-muted">{t("pages.b1.tipsLater")}</p>
    </>
  );
}
