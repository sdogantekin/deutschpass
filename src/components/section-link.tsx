import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { track } from "../analytics";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";
import { MarkGerman } from "./mark-german";
import { ProgressBar } from "./progress-bar";

const MODULES = { test: "citizenship_test", b1: "b1" } as const;

/** A row on the home page that opens a section, with its progress if `bar` is given. */
export function SectionLink({
  page,
  bar,
  children,
}: {
  page: keyof typeof MODULES;
  bar?: { value: number; max: number };
  children: ReactNode; // a few words, or the numbers of the bar
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <li>
      <Link
        to={`/${language}/${page}`}
        onClickCapture={ignoreSecondClick}
        onClick={() =>
          track("module_selected", { module: MODULES[page], source: "section" })
        }
        className="block px-5 py-4 wrap-anywhere"
      >
        <span className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="font-bold text-link underline underline-offset-4">
            <MarkGerman>{t(`pages.${page}.heading`)}</MarkGerman>
          </span>{" "}
          <span>{children}</span>
        </span>
        {bar && <ProgressBar {...bar} />}
      </Link>
    </li>
  );
}
