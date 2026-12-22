import { Link, useLocation, type MetaArgs } from "react-router";
import { BilingualPage } from "../components/bilingual-page";
import { PageHeading } from "../components/page-heading";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "notFound");
}

export default function NotFound() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname);

  if (!language) return <BilingualPage page="notFound" />;

  return (
    <>
      <PageHeading>{t("pages.notFound.heading")}</PageHeading>
      <p className="mt-4">{t("pages.notFound.text")}</p>
      <Link
        to={`/${language}`}
        className="inline-flex min-h-11 items-center text-link underline underline-offset-4"
      >
        {t("pages.notFound.link")}
      </Link>
    </>
  );
}
