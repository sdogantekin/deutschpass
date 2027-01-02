import { Link, useLocation } from "react-router";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";
import type { Section } from "./section-row";

const LISTS = { tips: "lessons", texts: "texts" };

/**
 * "Home › Citizenship test", above the heading of a page below a section (D52),
 * or with `page` also the list above a tip or a text: "Home › German B1 › Mini lessons".
 * The heading names the page itself. Below 48rem, so on phones and with large text,
 * only the last link is there, as the way back: "‹ Mini lessons". CSS decides, so
 * nothing jumps. A second click is ignored like in BackLink.
 */
export function PagePath({
  section,
  page,
}: {
  section: Section;
  page?: keyof typeof LISTS; // in the section
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const links = [
    { to: `/${language}`, name: t("path.home") },
    { to: `/${language}/${section}`, name: t(`pages.${section}.heading`) },
  ];
  if (page) {
    links.push({ to: `/${language}/${section}/${LISTS[page]}`, name: t(`pages.${page}.heading`) });
  }

  return (
    <nav aria-label={t("path.label")} className="-mt-5">
      <ol className="flex flex-wrap items-center gap-x-2">
        {links.map(({ to, name }, index) => {
          const isParent = index === links.length - 1;
          return (
            <li
              key={to}
              className={`items-center gap-x-2 ${isParent ? "flex" : "hidden md:flex"}`}
            >
              {index > 0 && (
                <span aria-hidden="true" className="hidden text-muted md:inline">
                  ›
                </span>
              )}
              <Link
                to={to}
                onClickCapture={ignoreSecondClick}
                // On a phone, the tap area is wider than the text, up to near the edge, and
                // the focus ring is inside it, so that it does not cross the heading.
                className="inline-flex min-h-11 min-w-11 items-center gap-x-2 text-link max-md:-ml-3 max-md:pr-4 max-md:pl-3 max-md:-outline-offset-3 md:underline md:underline-offset-4"
              >
                {isParent && (
                  <>
                    <BackSign />
                    <span className="sr-only md:hidden">{t("path.back")}</span>
                  </>
                )}
                {name}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function BackSign() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 24"
      className="-ml-0.5 h-5 w-2.5 shrink-0 fill-none stroke-current stroke-[2.5] md:hidden"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 5l-7 7 7 7" />
    </svg>
  );
}
