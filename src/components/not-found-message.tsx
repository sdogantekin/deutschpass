import { Link, useLocation } from "react-router";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { PageHeading } from "./page-heading";

/** For URLs with a language. Also shown for a deck that does not exist (D32). */
export function NotFoundMessage() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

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
