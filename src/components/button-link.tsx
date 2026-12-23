import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";

/**
 * A link to a test page that looks like a button. It can appear right after a
 * click, so it ignores the second click of a double click.
 */
export function ButtonLink({
  page,
  children,
}: {
  page: "exam" | "practice" | "results" | "review";
  children: ReactNode;
}) {
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <Link
      to={`/${language}/test/${page}`}
      onClickCapture={ignoreSecondClick}
      className="mt-3 inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-link px-6 py-2 font-bold wrap-anywhere text-link"
    >
      {children}
    </Link>
  );
}
