import { Link, useLocation } from "react-router";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";
import { MarkGerman } from "./mark-german";

const PATHS = { home: "", test: "/test", b1: "/b1" };

/**
 * One level up, above the page heading. After a double click on a link to this
 * page, the second click can land here, so it is ignored. With `arrow`, it shows
 * only an arrow, for a row with other things.
 */
export function BackLink({
  to,
  arrow = false,
}: {
  to: keyof typeof PATHS;
  arrow?: boolean;
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <div className={arrow ? "-ml-3" : "-mt-5"}>
      <Link
        to={`/${language}${PATHS[to]}`}
        onClickCapture={ignoreSecondClick}
        className={`text-link ${arrow ? "grid size-11 place-items-center" : "inline-flex min-h-11 items-center underline underline-offset-4"}`}
      >
        {arrow && (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-6 fill-none stroke-current stroke-[2.5]"
          >
            <path d="M20 12H5M11 5l-7 7 7 7" />
          </svg>
        )}
        {/* One flex item, or the spaces around the German words get lost. */}
        <span className={arrow ? "sr-only" : undefined}>
          <MarkGerman>{t(`backLink.${to}`)}</MarkGerman>
        </span>
      </Link>
    </div>
  );
}
