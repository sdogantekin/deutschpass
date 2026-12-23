import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";

/** The results appear right after a click, so the link ignores its second click. */
export function ResultsLink({
  page,
  children,
}: {
  page: "exam" | "practice";
  children: ReactNode;
}) {
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <Link
      to={`/${language}/test/${page}`}
      onClickCapture={ignoreSecondClick}
      className="mt-3 inline-flex min-h-12 items-center rounded-xl border-2 border-link px-6 font-bold text-link"
    >
      {children}
    </Link>
  );
}
