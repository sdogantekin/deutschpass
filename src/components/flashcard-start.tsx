import type { Ref } from "react";
import type { DeckFile } from "../b1/card";
import { EXTRA_NEW_CARDS, newCardsOn } from "../b1/daily";
import { cardsForToday } from "../b1/selection";
import { useT } from "../i18n";
import type { Progress } from "../progress";
import { ButtonLink } from "./button-link";
import { DeckCounts } from "./deck-counts";

/** The counts of the deck, and a start button as long as it has due or new cards. */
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
  onStart: (newCount: number) => void;
}) {
  const t = useT();
  const hasDrafts = deck.cards.some(({ status }) => status === "draft");
  // Not with selectCards, which needs a random number (D35).
  const offer =
    progress && today ? cardsForToday(deck.cards, progress, today) : null;
  const isDone = offer !== null && offer.due + offer.fresh === 0;
  const extra = isDone ? Math.min(EXTRA_NEW_CARDS, offer.unseen) : 0;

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
        {!isDone && t("pages.deck.how.heading")}
        {isDone &&
          t(extra > 0 ? "pages.deck.done.goalHeading" : "pages.deck.done.heading")}
      </h2>
      {isDone ? (
        <>
          {extra > 0 && progress && today ? (
            <>
              <p className="mt-2 font-bold">
                {t("dailyGoal.today", {
                  number: newCardsOn(progress.cardDay, today),
                  goal: progress.newCardLimit,
                })}
              </p>
              <p className="mt-2">{t("pages.deck.done.goal")}</p>
            </>
          ) : (
            <p className="mt-2">{t("pages.deck.done.nothingDue")}</p>
          )}
          <ButtonLink page="cards" quiet={extra > 0}>
            {t("pages.deck.toDecks")}
          </ButtonLink>
        </>
      ) : (
        <>
          <p className="mt-2">{t("pages.deck.how.look")}</p>
          <p className="mt-2">{t("pages.deck.how.rate")}</p>
        </>
      )}
      <p className="mt-4 text-muted">{t("pages.deck.stages")}</p>
      {offer && (!isDone || extra > 0) && (
        // Always in view on a phone. See "sticky-bar" in app.css.
        <div className="sticky-bar mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line bg-page py-3">
          {!isDone && (
            <p className="flex-1">
              {t("pages.deck.session", { due: offer.due, fresh: offer.fresh })}
            </p>
          )}
          <button
            type="button"
            onClick={() => onStart(isDone ? EXTRA_NEW_CARDS : offer.fresh)}
            className="min-h-12 rounded-xl border-2 border-link px-6 py-2 font-bold text-link"
          >
            {isDone
              ? t("pages.deck.done.more", { count: extra })
              : t("pages.deck.start")}
          </button>
        </div>
      )}
    </>
  );
}
