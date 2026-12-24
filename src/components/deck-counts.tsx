import type { Card } from "../b1/card";
import { deckStats } from "../b1/stats";
import { useT } from "../i18n";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";

/** The progress in these cards. */
export function DeckCounts({ cards }: { cards: Card[] }) {
  const t = useT();
  const progress = useProgress()?.progress;
  const today = useToday();
  const stats =
    progress && today ? deckStats(cards, progress.cards, today) : null;

  return (
    <div className="mt-3 flex flex-wrap gap-x-4">
      {(["new", "learning", "known"] as const).map((stage) => (
        <p key={stage}>
          {t(`pages.deck.counts.${stage}`, { number: stats?.[stage] ?? "…" })}
        </p>
      ))}
    </div>
  );
}
