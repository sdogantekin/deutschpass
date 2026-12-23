import type { Card } from "../b1/card";
import { deckStats } from "../b1/stats";
import { useT } from "../i18n";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";

/** The progress in these cards. The number of cards is known before the rest. */
export function DeckCounts({ cards }: { cards: Card[] }) {
  const t = useT();
  const progress = useProgress()?.progress;
  const today = useToday();
  const stats =
    progress && today ? deckStats(cards, progress.cards, today) : null;

  return (
    <>
      <p className="mt-1 text-muted">
        {t("pages.cards.deck.cards", { number: cards.length })}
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
    </>
  );
}
