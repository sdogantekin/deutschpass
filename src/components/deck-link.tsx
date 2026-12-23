import { Link, useLocation } from "react-router";
import type { DeckFile } from "../b1/card";
import { deckStats } from "../b1/stats";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";

/** A list item for one deck, with its progress. */
export function DeckLink({ deck }: { deck: DeckFile }) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const progress = useProgress()?.progress;
  const today = useToday();
  const stats =
    progress && today ? deckStats(deck.cards, progress.cards, today) : null;

  return (
    <li className="relative min-w-0 rounded-2xl border-2 border-line bg-card p-5 hover:border-link">
      <h3 className="text-lg font-bold">
        {/* The link covers the whole box, but its name is only the title. */}
        <Link
          to={`/${language}/b1/cards/${deck.id}`}
          className="text-link underline underline-offset-4 after:absolute after:inset-0"
        >
          {deck.title[language]}
        </Link>
      </h3>
      <p className="mt-1 text-muted">
        {t("pages.cards.deck.cards", { number: deck.cards.length })}
      </p>
      <div className="mt-3 flex flex-wrap gap-x-4">
        {(["new", "learning", "known"] as const).map((stage) => (
          <p key={stage}>
            {t(`pages.cards.deck.${stage}`, { number: stats?.[stage] ?? "…" })}
          </p>
        ))}
      </div>
      <p className={stats?.due ? "mt-1 font-bold" : "mt-1"}>
        {t("pages.cards.deck.due", { number: stats?.due ?? "…" })}
      </p>
    </li>
  );
}
