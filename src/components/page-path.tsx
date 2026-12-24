import { Link, useLocation } from "react-router";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";
import { MarkGerman } from "./mark-german";
import type { Section } from "./section-row";

/**
 * "Home › Citizenship test", above the heading of a page below a section (D52),
 * or with `page` also the page above a tip: "Home › Deutsch B1 › Mini lessons".
 * The heading names the page itself. A second click is ignored like in BackLink.
 */
export function PagePath({
  section,
  page,
}: {
  section: Section;
  page?: "tips"; // in the section
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const link = {
    onClickCapture: ignoreSecondClick,
    className:
      "inline-flex min-h-11 min-w-11 items-center text-link underline underline-offset-4",
  };

  return (
    <nav aria-label={t("path.label")} className="-mt-5">
      <ol className="flex flex-wrap items-center gap-x-2">
        <li>
          <Link to={`/${language}`} {...link}>
            {t("path.home")}
          </Link>
        </li>
        <li className="flex items-center gap-x-2">
          <Separator />
          <Link to={`/${language}/${section}`} {...link}>
            {/* One flex item, like in BackLink. */}
            <span>
              <MarkGerman>{t(`pages.${section}.heading`)}</MarkGerman>
            </span>
          </Link>
        </li>
        {page && (
          <li className="flex items-center gap-x-2">
            <Separator />
            <Link to={`/${language}/${section}/lessons`} {...link}>
              {t(`pages.${page}.heading`)}
            </Link>
          </li>
        )}
      </ol>
    </nav>
  );
}

function Separator() {
  return (
    <span aria-hidden="true" className="text-muted">
      ›
    </span>
  );
}
