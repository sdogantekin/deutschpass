import type { Ref } from "react";
import { MIXED, type Card } from "../b1/card";
import { EXTRA_NEW_CARDS } from "../b1/daily";
import { cardsForToday, MAX_DUE } from "../b1/selection";
import { useT } from "../i18n";
import type { Progress } from "../progress";
import { ButtonLink } from "./button-link";
import { DeckCounts } from "./deck-counts";
import { offerText } from "./offer-text";

/** The counts of a deck or of all decks, and a start button if a card is due or new. */
export function FlashcardStart({
  deckId,
  cards,
  progress,
  today,
  headingRef,
  onStart,
}: {
  deckId: string; // or MIXED
  cards: Card[];
  progress: Progress | undefined; // undefined while prerendering and hydrating
  today: string | null; // null as well
  headingRef: Ref<HTMLHeadingElement>;
  onStart: (newCount: number) => void;
}) {
  const t = useT();
  const isMixed = deckId === MIXED;
  const hasDrafts = cards.some(({ status }) => status === "draft");
  // Not with selectCards, which needs a random number (D35).
  const offer =
    progress && today ? cardsForToday(cards, progress, today) : null;
  const isDone = offer !== null && offer.due + offer.fresh === 0;
  const extra = isDone ? Math.min(EXTRA_NEW_CARDS, offer.unseen) : 0;

  // Last on the page, because it is known only after the progress is loaded.
  const isFirstTime = progress?.cardDay === null;

  function heading() {
    if (!isDone) return "pages.deck.how.heading";
    if (extra === 0) return "pages.deck.done.heading";
    return isMixed ? "pages.b1.done" : "pages.deck.done.deckHeading";
  }

  return (
    <>
      {isMixed && (
        <>
          <p>{t("pages.mixed.intro")}</p>
          <p className="mt-1 text-muted">
            {t("pages.deck.counts.cards", { number: cards.length })}
          </p>
        </>
      )}
      <DeckCounts cards={cards} />
      <p className="mt-3 text-muted">{t("pages.deck.stages")}</p>
      {hasDrafts && (
        <p className="mt-3 text-sm text-muted">{t("pages.b1.draft")}</p>
      )}
      {offer && offer.due > MAX_DUE && (
        <p className="mt-3">{t("pages.deck.maxDue", { number: MAX_DUE })}</p>
      )}
      {(isDone || isFirstTime) && (
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="mt-6 scroll-mt-4 text-xl font-bold outline-none"
        >
          {t(heading())}
        </h2>
      )}
      {isDone && (
        <>
          <p className="mt-2">
            {extra > 0 && t("pages.deck.done.goal")}
            {extra === 0 &&
              t(isMixed ? "dailyGoal.allStarted" : "pages.deck.done.nothingDue")}
          </p>
          <ButtonLink page="b1" quiet={extra > 0}>
            {t("pages.deck.toDecks")}
          </ButtonLink>
        </>
      )}
      {!isDone && isFirstTime && (
        <>
          <p className="mt-2">{t("pages.deck.how.look")}</p>
          <p className="mt-2">{t("pages.deck.how.rate")}</p>
        </>
      )}
      {offer && (!isDone || extra > 0) && (
        // Always in view on a phone. See "sticky-bar" in app.css.
        <div className="sticky-bar mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line bg-page py-3">
          {!isDone && (
            <p className="flex-1">{offerText(t, offer)}</p>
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
