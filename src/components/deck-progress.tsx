import type { Card } from "../b1/card";
import { deckStats } from "../b1/stats";
import { useT } from "../i18n";
import type { Progress } from "../progress";
import { ProgressBar } from "./progress-bar";

/** The started words of a deck or of all decks, and how many are learned (D53). */
export function DeckProgress({
  cards,
  progress,
  today,
}: {
  cards: Card[];
  progress: Progress;
  today: string;
}) {
  const t = useT();
  const stats = deckStats(cards, progress.cards, today);
  const numbers = {
    number: stats.learning + stats.known,
    total: cards.length,
    known: stats.known,
  };
  const key = stats.known > 0 ? "startedAndKnown" : "started";

  return (
    <div className="mt-5">
      <ProgressBar value={numbers.number} max={numbers.total} />
      <p className="mt-2">
        <span aria-hidden="true">{t(`pages.deck.progress.${key}`, numbers)}</span>
        <span className="sr-only">{t(`pages.deck.progress.${key}Spoken`, numbers)}</span>
      </p>
    </div>
  );
}
