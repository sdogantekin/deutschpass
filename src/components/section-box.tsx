import type { ReactNode } from "react";
import { useT } from "../i18n";
import { MarkGerman } from "./mark-german";
import { SectionRow, type Section } from "./section-link";

const ICONS = {
  // A sheet with answers
  test: "M5 3h14v18H5zM8 8.5l1.2 1.2L11.5 7M14 8.5h2M8 14.5l1.2 1.2 2.3-2.7M14 14.5h2",
  // Two cards, one behind the other
  b1: "M8 7V4h12v13h-3M4 7h13v13H4zM8 16l2.5-6 2.5 6M8.9 14h3.2",
};

const COLORS = {
  test: "bg-red/10 text-red",
  b1: "bg-gold/15 text-gold-ink",
};

/** One of the two sections on the home page (D51). */
export function SectionBox({
  section,
  isLink = false,
  children,
}: {
  section: Section;
  isLink?: boolean; // the heading leads to the section
  children: ReactNode;
}) {
  const t = useT();
  const heading = (
    // With large text, the name goes below the icon.
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span className={`shrink-0 rounded-xl p-2 ${COLORS[section]}`}>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-6 fill-none stroke-current stroke-[1.75]"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={ICONS[section]} />
        </svg>
      </span>
      <h2 className="min-w-0 text-xl font-bold hyphens-auto">
        <MarkGerman>{t(`pages.${section}.heading`)}</MarkGerman>
      </h2>
    </div>
  );

  return (
    <section className="relative flex min-w-0 flex-col rounded-2xl border-2 border-line bg-card wrap-break-word">
      {isLink ? (
        <SectionRow section={section}>{heading}</SectionRow>
      ) : (
        <div className="px-5 pt-5">{heading}</div>
      )}
      {children}
    </section>
  );
}
