import { Link, useLocation } from "react-router";
import { streakOn } from "../b1/daily";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";
import { MarkGerman } from "./mark-german";

/**
 * Nothing until there is progress. It must not load the decks, so it has no due
 * cards (D36).
 */
export function HomeB1Progress() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const progress = useProgress()?.progress;
  const today = useToday();
  if (!progress || !today) return null;

  const studied = Object.keys(progress.cards).length;
  if (studied === 0) return null;
  const streak = streakOn(progress.cardDay, today);

  // On wide screens always in the right column, under the box of this module.
  return (
    <section className="mt-10 space-y-2 wrap-break-word sm:ml-auto sm:w-[calc(50%-0.5rem)]">
      <h2 className="text-xl font-bold">
        <MarkGerman>{t("pages.home.b1Progress.heading")}</MarkGerman>
      </h2>
      {streak > 0 && <p>{t("streak", { count: streak })}</p>}
      <p>{t("pages.home.b1Progress.cards", { number: studied })}</p>
      <Link
        to={`/${language}/b1/cards`}
        className="inline-flex min-h-11 items-center text-link underline underline-offset-4"
      >
        {t("pages.home.b1Progress.more")}
      </Link>
    </section>
  );
}
