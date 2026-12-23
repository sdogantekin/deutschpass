import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";

const PATHS = {
  exam: "test/exam",
  practice: "test/practice",
  results: "test/results",
  review: "test/review",
  cards: "b1/cards",
};

/**
 * A link to a page that looks like a button. It can appear right after a
 * click, so it ignores the second click of a double click.
 */
export function ButtonLink({
  page,
  children,
}: {
  page: keyof typeof PATHS;
  children: ReactNode;
}) {
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <Link
      to={`/${language}/${PATHS[page]}`}
      onClickCapture={ignoreSecondClick}
      className="mt-3 inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-link px-6 py-2 font-bold wrap-anywhere text-link"
    >
      {children}
    </Link>
  );
}
