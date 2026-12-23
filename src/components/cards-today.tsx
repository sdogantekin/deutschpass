import { newCardsLeft, streakOn } from "../b1/daily";
import { DECKS } from "../b1/decks";
import { deckStats } from "../b1/stats";
import { useT } from "../i18n";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";

/** The due cards of all decks and the streak. */
export function CardsToday() {
  const t = useT();
  const progress = useProgress()?.progress;
  const today = useToday();
  if (!progress || !today) {
    return (
      <>
        <p>{t("pages.cards.deck.due", { number: "…" })}</p>
        <p>…</p>
      </>
    );
  }

  const { cards, cardDay, newCardLimit } = progress;
  if (Object.keys(cards).length === 0) {
    return <p>{t("pages.b1.firstTime")}</p>;
  }

  const stats = deckStats(
    DECKS.flatMap((deck) => deck.cards),
    cards,
    today,
  );
  const streak = streakOn(cardDay, today);
  const canLearnNew =
    stats.new > 0 && newCardsLeft(cardDay, newCardLimit, today) > 0;
  // Do not ask for a card today if there is none to practice.
  const hasCards = stats.due > 0 || stats.new > 0;
  const isAtRisk = cardDay !== null && cardDay.day < today && streak > 0;

  return (
    <>
      {stats.due > 0 ? (
        <p className="font-bold">
          {t("pages.cards.deck.due", { number: stats.due })}
        </p>
      ) : (
        <p>{t(canLearnNew ? "pages.b1.onlyNew" : "pages.b1.nothingDue")}</p>
      )}
      {streak > 0 && <p>{t("streak", { count: streak })}</p>}
      {isAtRisk && hasCards && <p>{t("pages.b1.keepStreak")}</p>}
    </>
  );
}
