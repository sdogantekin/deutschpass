import { Link, useLocation } from "react-router";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";
import { MarkGerman } from "./mark-german";

const PATHS = { home: "", test: "/test", b1: "/b1", cards: "/b1/cards" };

/**
 * One level up, above the page heading. After a double click on a link to this
 * page, the second click can land here, so it is ignored.
 */
export function BackLink({ to }: { to: keyof typeof PATHS }) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <div className="-mt-5">
      <Link
        to={`/${language}${PATHS[to]}`}
        onClickCapture={ignoreSecondClick}
        className="inline-flex min-h-11 items-center text-link underline underline-offset-4"
      >
        {/* One flex item, or the spaces around the German words get lost. */}
        <span>
          <MarkGerman>{t(`backLink.${to}`)}</MarkGerman>
        </span>
      </Link>
    </div>
  );
}
