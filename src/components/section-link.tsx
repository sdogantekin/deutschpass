import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { track } from "../analytics";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";

const MODULES = { test: "citizenship_test", b1: "b1" } as const;
export type Section = keyof typeof MODULES;
type Page = "practice" | "review" | "exam"; // of the citizenship test

export const ROW = "flex min-h-12 items-center gap-x-4 px-5 py-3";

/** One row of a box. The whole row is the link. */
export function SectionRow({
  children,
  ...link
}: {
  section: Section;
  page?: Page;
  children: ReactNode;
}) {
  return (
    <SectionLink
      {...link}
      className={`${ROW} group first:rounded-t-[0.875rem] last:rounded-b-[0.875rem] hover:bg-link/5 focus-visible:-outline-offset-4`}
    >
      <div className="min-w-0 flex-1">{children}</div>
      <svg
        aria-hidden="true"
        viewBox="0 0 12 24"
        className="h-5 w-2.5 shrink-0 fill-none stroke-muted stroke-[2.5] group-hover:stroke-link"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m2 5 7 7-7 7" />
      </svg>
    </SectionLink>
  );
}

/** A link from the home page to a section or to one of its pages. */
export function SectionLink({
  section,
  page,
  className,
  children,
}: {
  section: Section;
  page?: Page;
  className: string;
  children: ReactNode;
}) {
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <Link
      to={`/${language}/${section}${page ? `/${page}` : ""}`}
      onClickCapture={ignoreSecondClick}
      onClick={() =>
        track("module_selected", { module: MODULES[section], source: "section" })
      }
      className={className}
    >
      {children}
    </Link>
  );
}
