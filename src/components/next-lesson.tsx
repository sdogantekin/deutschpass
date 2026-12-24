import { useLocation } from "react-router";
import type { TipSummary } from "../content-facts";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { MainLink } from "./main-link";

/** The mini lesson to do next, with a button that opens it. */
export function NextLesson({
  tip,
  isFirst = false,
  outlined,
  onClick,
}: {
  tip: TipSummary;
  isFirst?: boolean; // no lesson is done
  outlined?: boolean;
  onClick?: () => void;
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <>
      <p className="mt-4 text-sm font-bold text-link">
        {t(isFirst ? "pages.tips.first" : "pages.tips.next")}
      </p>
      <h3 className="mt-1 text-lg font-bold text-balance">{tip.title[language]}</h3>
      <MainLink
        to={`b1/lessons/${tip.slug}`}
        outlined={outlined}
        onClick={onClick}
      >
        {t("pages.tips.start")}
      </MainLink>
    </>
  );
}
