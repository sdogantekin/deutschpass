import { Link, useLocation } from "react-router";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";

/**
 * One level up, above the page heading. After a double click on a link to this
 * page, the second click can land here, so it is ignored.
 */
export function BackLink({ to }: { to: "home" | "test" }) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <div className="-mt-5">
      <Link
        to={to === "home" ? `/${language}` : `/${language}/test`}
        onClickCapture={ignoreSecondClick}
        className="inline-flex min-h-11 items-center text-link underline underline-offset-4"
      >
        {t(`backLink.${to}`)}
      </Link>
    </div>
  );
}
