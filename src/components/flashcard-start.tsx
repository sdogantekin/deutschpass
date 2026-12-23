import type { Ref } from "react";
import type { DeckFile } from "../b1/card";
import { newCardsLeft } from "../b1/daily";
import { deckStats } from "../b1/stats";
import { useT } from "../i18n";
import type { Progress } from "../progress";
import { ButtonLink } from "./button-link";
import { DeckCounts } from "./deck-counts";

/** The counts of the deck, and the start button if there is something to do. */
export function FlashcardStart({
  deck,
  progress,
  today,
  headingRef,
  onStart,
}: {
  deck: DeckFile;
  progress: Progress | undefined; // undefined while prerendering and hydrating
  today: string | null; // null as well
  headingRef: Ref<HTMLHeadingElement>;
  onStart: () => void;
}) {
  const t = useT();
  const hasDrafts = deck.cards.some(({ status }) => status === "draft");
  // Not with selectCards, which needs a random number (D35).
  const stats =
    progress && today ? deckStats(deck.cards, progress.cards, today) : null;
  const fresh =
    stats && progress && today
      ? Math.min(
          stats.new,
          newCardsLeft(progress.cardDay, progress.newCardLimit, today),
        )
      : 0;
  const isDone = stats !== null && stats.due + fresh === 0;

  return (
    <>
      <DeckCounts deck={deck} />
      {hasDrafts && (
        <p className="mt-3 text-sm text-muted">{t("pages.cards.draft")}</p>
      )}
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-6 scroll-mt-4 text-xl font-bold outline-none"
      >
        {t(isDone ? "pages.deck.done.heading" : "pages.deck.how.heading")}
      </h2>
      {isDone ? (
        <>
          <p className="mt-2">
            {stats.new > 0
              ? t("pages.deck.done.limit", { number: progress?.newCardLimit })
              : t("pages.deck.done.nothingDue")}
          </p>
          <ButtonLink page="cards">{t("pages.deck.toDecks")}</ButtonLink>
        </>
      ) : (
        <>
          <p className="mt-2">{t("pages.deck.how.look")}</p>
          <p className="mt-2">{t("pages.deck.how.rate")}</p>
        </>
      )}
      {stats && !isDone && (
        // Always in view on a phone. See "sticky-bar" in app.css.
        <div className="sticky-bar mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line bg-page py-3">
          <p className="flex-1">
            {t("pages.deck.session", { due: stats.due, fresh })}
          </p>
          <button
            type="button"
            onClick={onStart}
            className="min-h-12 rounded-xl border-2 border-link px-6 font-bold text-link"
          >
            {t("pages.deck.start")}
          </button>
        </div>
      )}
    </>
  );
}
