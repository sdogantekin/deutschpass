import type { MouseEvent, ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";

const PATHS = {
  exam: "test/exam",
  practice: "test/practice",
  results: "test/results",
  review: "test/review",
  b1: "b1",
  lessons: "b1/lessons",
};

/**
 * A link to a page that looks like a button. It can appear right after a
 * click, so it ignores the second click of a double click. With `quiet`, it is
 * an underlined text, for a page where another button matters more.
 */
export function ButtonLink({
  page,
  quiet = false,
  onClick,
  children,
}: {
  page: keyof typeof PATHS;
  quiet?: boolean;
  onClick?: (event: MouseEvent) => void;
  children: ReactNode;
}) {
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <Link
      to={`/${language}/${PATHS[page]}`}
      onClickCapture={ignoreSecondClick}
      onClick={onClick}
      className={`mt-3 inline-flex items-center wrap-anywhere text-link ${
        quiet
          ? "min-h-11 underline underline-offset-4"
          : "min-h-12 justify-center rounded-xl border-2 border-link px-6 py-2 text-center font-bold text-balance"
      }`}
    >
      {children}
    </Link>
  );
}
