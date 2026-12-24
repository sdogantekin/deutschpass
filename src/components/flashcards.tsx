import { useEffectEvent, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigate, useNavigation } from "react-router";
import { track } from "../analytics";
import { MIXED, type Card } from "../b1/card";
import { startCardSession, useCardSession } from "../b1/card-session";
import { DECKS } from "../b1/decks";
import { cardsForToday, mixDecks } from "../b1/selection";
import { startSession } from "../b1/start-session";
import { languageFromPath } from "../i18n/language";
import { changeAndFocus } from "../lib/change-and-focus";
import { takeStartRequest } from "../lib/start-request";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";
import { DoubleClickGuard } from "./double-click-guard";
import { FlashcardSession } from "./flashcard-session";
import { FlashcardStart } from "./flashcard-start";
import { FlashcardSummary } from "./flashcard-summary";
import { PageHeading } from "./page-heading";
import { PagePath } from "./page-path";

/**
 * The page of a deck or of the mixed session: its start screen, the running
 * session, or the report. The cards fill the first screen, so the heading is then
 * only for screen readers (D51).
 */
export function Flashcards({
  deckId,
  title,
  description,
  cards,
  deckTitle,
}: {
  deckId: string; // or MIXED
  title: string;
  description: string | undefined;
  cards: Card[];
  deckTitle?: (card: Card) => string | undefined; // only in a mixed session
}) {
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const navigate = useNavigate();
  const session = useCardSession(deckId);
  const mixedSession = useCardSession(MIXED);
  const nextPath = useNavigation().location?.pathname;
  const progress = useProgress()?.progress;
  const today = useToday();
  const heading = useRef<HTMLHeadingElement>(null); // of what is on screen
  const keyArea = useRef<HTMLDivElement>(null);

  // The user came to start at once. A running session goes on (D46).
  const startIfRequested = useEffectEvent(() => {
    if (deckId !== MIXED || !progress || !today) return;
    if (!takeStartRequest("cards")) return;
    if (session && !session.practice && session.position < session.cardIds.length)
      return;
    const { fresh } = cardsForToday(cards, progress, today);
    startSession(deckId, cards, progress, today, fresh);
  });
  useLayoutEffect(() => startIfRequested(), []);

  function handleStart(newCount: number) {
    if (!progress || !today) return;
    changeAndFocus(
      () => startSession(deckId, cards, progress, today, newCount),
      heading,
      "top",
    );
  }

  function handlePractice(cardIds: string[]) {
    changeAndFocus(() => startCardSession(deckId, cardIds, true), heading, "top");
    track("flashcard_practice_started", { deck_id: deckId });
  }

  function handleMoreCards(newCount: number) {
    if (deckId === MIXED) {
      handleStart(newCount);
      return;
    }
    if (!progress || !today) return;
    const mixed = mixDecks(DECKS, progress.cards);
    if (startSession(MIXED, mixed, progress, today, newCount)) {
      void navigate(`/${language}/b1/mixed`);
    }
  }

  const card = session && cards.find(({ id }) => id === session.cardIds[session.position]);
  const isRunning = !!card && !!progress && !!today;

  function content() {
    // The report has started a mixed session, but its page is still loading. The
    // start screen of the deck could replace that session.
    if (!session && mixedSession && nextPath === `/${language}/b1/mixed`) {
      return null;
    }
    if (!session || !progress || !today) {
      return (
        <FlashcardStart
          isMixed={deckId === MIXED}
          description={description}
          cards={cards}
          progress={progress}
          today={today}
          headingRef={heading}
          onStart={handleStart}
        />
      );
    }
    if (!card) {
      return (
        <FlashcardSummary
          session={session}
          title={title}
          cards={cards}
          progress={progress}
          today={today}
          headingRef={heading}
          onPractice={handlePractice}
          onMoreCards={handleMoreCards}
        />
      );
    }
    return (
      <FlashcardSession
        session={session}
        card={card}
        deckTitle={deckTitle?.(card)}
        saved={progress.cards[card.id]}
        today={today}
        heading={heading}
        keyArea={keyArea}
      />
    );
  }

  return (
    // Phones do not always report the second tap of a double tap as one.
    <DoubleClickGuard minGapMs={400}>
      {!isRunning && <PagePath section="b1" />}
      {/* Focusable, so that the keys also work after a click on the card. With
          the h1, because it gets the focus when the user comes back (D10). */}
      <div
        ref={keyArea}
        tabIndex={-1}
        className={`first-screen outline-none ${isRunning ? "card-session flex flex-1 flex-col" : ""}`}
      >
        <PageHeading hidden={isRunning}>{title}</PageHeading>
        {isRunning ? content() : <div className="mt-4">{content()}</div>}
      </div>
    </DoubleClickGuard>
  );
}
