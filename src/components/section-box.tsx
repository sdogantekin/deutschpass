import type { ReactNode } from "react";
import { useT } from "../i18n";
import { SectionIcon } from "./section-icon";
import { SectionRow, type Section } from "./section-row";

const COLORS = {
  test: "bg-red/10 text-red",
  b1: "bg-gold/15 text-gold-ink",
};

/** One of the two sections on the home page, with its parts (D51). */
export function SectionBox({
  section,
  children,
}: {
  section: Section;
  children: ReactNode;
}) {
  return (
    <section className={BOX}>
      <SectionRow section={section}>
        {/* With large text, the name goes below the icon. */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Icon section={section} />
          <Name section={section} />
        </div>
      </SectionRow>
      {children}
    </section>
  );
}

/** For new users: what the section offers. The whole box is the link (D52). */
export function SectionIntro({ section }: { section: Section }) {
  const t = useT();

  return (
    <div className={BOX}>
      <SectionRow section={section}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Icon section={section} />
          <div className="min-w-0 flex-[1_1_10rem]">
            <Name section={section} />{" "}
            <p className="text-sm">{t(`pages.home.sections.${section}`)}</p>
          </div>
        </div>
      </SectionRow>
    </div>
  );
}

const BOX =
  "flex min-w-0 flex-col rounded-2xl border-2 border-line bg-card wrap-break-word";

function Icon({ section }: { section: Section }) {
  return (
    <span className={`shrink-0 rounded-xl p-2 ${COLORS[section]}`}>
      <SectionIcon name={section} />
    </span>
  );
}

function Name({ section }: { section: Section }) {
  const t = useT();

  return (
    <h2 className="min-w-0 text-xl font-bold hyphens-auto">
      {t(`pages.${section}.heading`)}
    </h2>
  );
}
