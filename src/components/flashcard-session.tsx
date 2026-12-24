import { useEffect, useEffectEvent, useId, useRef, type RefObject } from "react";
import { flushSync } from "react-dom";
import { track } from "../analytics";
import { rateCard } from "../b1/actions";
import {
  PRACTICE_RATINGS,
  RATINGS,
  type Card,
  type Rating,
} from "../b1/card";
import {
  flipCard,
  isRepeat,
  nextCard,
  type CardSession,
} from "../b1/card-session";
import { ALL_CARDS } from "../b1/decks";
import { cardsForToday } from "../b1/selection";
import {
  daysUntilBack,
  nextStep,
  sessionProgress,
  sessionReport,
} from "../b1/session-view";
import { useT } from "../i18n";
import { changeAndFocus } from "../lib/change-and-focus";
import type { CardProgress, Progress } from "../progress";
import { BackLink } from "./back-link";
import { FlashcardView } from "./flashcard-view";
import { ProgressBar } from "./progress-bar";
import { RatingButtons } from "./rating-buttons";

/** The running session, up to the last rating. */
export function FlashcardSession({
  session,
  card,
  deckTitle,
  saved,
  today,
  heading,
  keyArea,
}: {
  session: CardSession;
  card: Card; // the one at session.position
  deckTitle: string | undefined; // only in a mixed session
  saved: CardProgress | undefined; // of this card
  today: string;
  heading: RefObject<HTMLHeadingElement | null>;
  // The keys work only while the focus is in here, so that nobody rates a card
  // by accident (WCAG 2.1.4).
  keyArea: RefObject<HTMLElement | null>;
}) {
  const t = useT();
  const back = useRef<HTMLHeadingElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const id = useId();
  const progressId = `${id}-progress`;
  const practiceId = `${id}-practice`;
  const { practice } = session;
  const repeat = isRepeat(session);
  const progress = sessionProgress(session);

  function handleFlip() {
    // Focus on the back makes screen readers read it.
    flushSync(flipCard);
    back.current!.focus({ preventScroll: true });
    // The page scrolls only if the card does not fit above the buttons. The
    // meaning counts most, so it stays in view.
    const cardEnd = back.current!.closest("article")!.getBoundingClientRect().bottom;
    const barTop = bar.current!.getBoundingClientRect().top;
    const hidden = cardEnd + 8 - Math.min(barTop, window.innerHeight);
    const room = back.current!.getBoundingClientRect().top - 8;
    if (hidden > 0 && room > 0) window.scrollBy(0, Math.min(hidden, room));
  }

  function handleCardClick() {
    // The click at the end of selecting text does not count.
    if (session.flipped || window.getSelection()?.isCollapsed === false) return;
    handleFlip();
  }

  function handleRate(rating: Rating) {
    if (!session.flipped) return; // rateCard does not know the session (D35)
    if (practice) {
      changeAndFocus(() => nextCard(rating), heading, "top"); // saves and sends nothing
      return;
    }
    const isEnd =
      rating !== "again" && session.position === session.cardIds.length - 1;
    let after!: Progress;
    changeAndFocus(
      () => {
        after = rateCard(card.id, repeat ? "again" : rating);
        nextCard(rating);
      },
      heading,
      "top",
    );
    if (!repeat) {
      track("flashcard_rated", {
        deck_id: card.deckId, // also in a mixed session
        rating,
        is_new: saved === undefined, // before this rating
      });
    }
    if (isEnd) {
      const ratings = repeat
        ? session.ratings
        : { ...session.ratings, [card.id]: rating };
      const seconds = Math.floor((Date.now() - session.startedAt) / 1000);
      track("flashcard_session_completed", {
        deck_id: session.deckId,
        cards_reviewed: progress.total,
        duration_sec: Math.max(seconds, 0),
        next_step: nextStep(
          sessionReport({ ...session, ratings }).hardIds.length,
          cardsForToday(ALL_CARDS, after, today),
        ),
      });
    }
  }

  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const element = event.target as Element;
    if (element.closest("a")) return; // the link back
    if (event.key === " ") {
      if (element.closest("button")) return; // it gets the space itself
      event.preventDefault(); // no scrolling, also while the key is held
      if (!event.repeat && !session.flipped) handleFlip();
      return;
    }
    const ratings = practice ? PRACTICE_RATINGS : RATINGS;
    const rating = ratings.find((_, index) => event.key === `${index + 1}`);
    if (rating && !event.repeat) handleRate(rating);
  });

  useEffect(() => {
    const area = keyArea.current;
    const listener = (event: KeyboardEvent) => handleKey(event);
    area?.addEventListener("keydown", listener);
    return () => area?.removeEventListener("keydown", listener);
  }, [keyArea]);

  return (
    <div className="@container flex flex-1 flex-col">
      <div className="mb-1 flex items-center gap-3">
        <BackLink to="b1" arrow />
        <div className="-mt-2 flex-1">
          <ProgressBar value={progress.finished} max={progress.total} />
        </div>
        <span aria-hidden="true" className="font-bold tabular-nums">
          {progress.finished} / {progress.total}
        </span>
        <p id={progressId} className="sr-only">
          {t("pages.deck.finished", {
            number: progress.finished,
            total: progress.total,
          })}
          {repeat && ` ${t("pages.deck.repeat")}`}
        </p>
      </div>
      {practice && (
        <p id={practiceId} className="mb-2 text-sm">
          {t("pages.deck.practice.note")}
        </p>
      )}
      <FlashcardView
        card={card}
        deckTitle={deckTitle}
        // The note is read out only once.
        progressId={
          practice && session.position === 0
            ? `${practiceId} ${progressId}`
            : progressId
        }
        isRepeat={repeat}
        flipped={session.flipped}
        onClick={handleCardClick}
        headingRef={heading}
        backRef={back}
      />
      {/* Always in view on a phone, but with large text, it would cover the card.
          See "sticky-bar" in app.css. */}
      <div
        ref={bar}
        className="sticky-bar mt-3 bg-page pb-3 low-wide:sticky low-wide:bottom-0 @max-[15.5rem]:static!"
      >
        {session.flipped ? (
          <RatingButtons
            practice={practice}
            daysUntilBack={(rating) =>
              daysUntilBack(saved, rating, repeat, today)
            }
            onRate={handleRate}
          />
        ) : (
          <button
            type="button"
            onClick={handleFlip}
            className="min-h-13 w-full rounded-xl border-2 border-link bg-link px-6 py-2 font-bold text-page"
          >
            {t("pages.deck.flip")}
          </button>
        )}
      </div>
      {/* Only with a mouse or touchpad, so probably with a keyboard. */}
      <p className="hidden text-sm text-muted pointer-fine:block">
        {t(practice ? "pages.deck.practice.keys" : "pages.deck.keys")}
      </p>
    </div>
  );
}
