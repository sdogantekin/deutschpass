import { Link, useLocation } from "react-router";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";

/**
 * An arrow back to the page German B1, for a row with other things. After a double
 * click on a link to this page, the second click can land here, so it is ignored.
 */
export function BackLink() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <div className="-ml-3">
      <Link
        to={`/${language}/b1`}
        onClickCapture={ignoreSecondClick}
        className="grid size-11 place-items-center text-link"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-6 fill-none stroke-current stroke-[2.5]"
        >
          <path d="M20 12H5M11 5l-7 7 7 7" />
        </svg>
        <span className="sr-only">{t("backLink.b1")}</span>
      </Link>
    </div>
  );
}
