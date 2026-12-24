import type { Ref } from "react";
import type { Card } from "../b1/card";
import { EXTRA_NEW_CARDS } from "../b1/daily";
import { ALL_CARDS } from "../b1/decks";
import { cardsForToday } from "../b1/selection";
import { deckStats } from "../b1/stats";
import { useT } from "../i18n";
import type { Progress } from "../progress";
import { ButtonLink } from "./button-link";
import { DeckProgress } from "./deck-progress";
import { extraCards, startText } from "./offer-text";

/** What a deck or the mixed deck is about, its progress, and a start button (D53). */
export function FlashcardStart({
  description,
  cards,
  progress,
  today,
  ...rest
}: {
  isMixed: boolean;
  description: string | undefined;
  cards: Card[]; // the new ones in the order of a session
  progress: Progress | undefined; // undefined while prerendering and hydrating
  today: string | null; // null as well
  headingRef: Ref<HTMLHeadingElement>;
  onStart: (newCount: number) => void;
}) {
  return (
    <>
      {description && <p>{description}</p>}
      {/* All at once, so that nothing moves when the progress is known. */}
      {progress && today && (
        <StartOffer cards={cards} progress={progress} today={today} {...rest} />
      )}
    </>
  );
}

function StartOffer({
  isMixed,
  cards,
  progress,
  today,
  headingRef,
  onStart,
}: {
  isMixed: boolean;
  cards: Card[];
  progress: Progress;
  today: string;
  headingRef: Ref<HTMLHeadingElement>;
  onStart: (newCount: number) => void;
}) {
  const t = useT();
  // Not with selectCards, which needs a random number (D35).
  const offer = cardsForToday(cards, progress, today);
  const isFirst = offer.unseen === cards.length;
  const isDone = offer.due + offer.fresh === 0;
  const extra = extraCards(offer);
  const newCount = isDone ? EXTRA_NEW_CARDS : offer.fresh;

  function doneHeading() {
    if (extra === 0) return "pages.deck.done.heading";
    // The goal is reached, but cards of other decks can still be due.
    const { due } = deckStats(ALL_CARDS, progress.cards, today);
    return due > 0 ? "pages.deck.done.newHeading" : "pages.b1.done";
  }

  return (
    <>
      {isFirst ? (
        <>
          <h2 className="mt-5 text-lg font-bold">
            {t("pages.deck.firstWords")}
          </h2>
          <ul className="mt-1 divide-y divide-line">
            {cards.slice(0, Math.min(newCount, 3)).map((card) => (
              <li
                key={card.id}
                lang="de"
                className="py-2 text-lg font-bold wrap-break-word hyphens-auto"
              >
                {card.article ? `${card.article} ${card.de}` : card.de}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <DeckProgress cards={cards} progress={progress} today={today} />
      )}
      {isDone && (
        <>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="mt-5 scroll-mt-4 text-xl font-bold outline-none"
          >
            {t(doneHeading())}
          </h2>
          <p className="mt-2">
            {extra > 0 && t("pages.deck.done.goal")}
            {extra === 0 &&
              t(isMixed ? "dailyGoal.allStarted" : "pages.deck.done.nothingDue")}
          </p>
        </>
      )}
      {(!isDone || extra > 0) && (
        // Always in view on a phone. See "sticky-bar" in app.css.
        <div className="sticky-bar mt-4 bg-page py-3">
          <button
            type="button"
            onClick={() => onStart(newCount)}
            className="min-h-12 w-full rounded-xl border-2 border-link bg-link px-6 py-2 font-bold text-page sm:w-auto"
          >
            {startText(t, offer, isFirst)}
          </button>
        </div>
      )}
      {isDone && (
        <ButtonLink page="b1" quiet={extra > 0}>
          {t("pages.deck.toDecks")}
        </ButtonLink>
      )}
    </>
  );
}
