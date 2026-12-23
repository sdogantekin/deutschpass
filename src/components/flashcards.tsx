import { useRef, type RefObject } from "react";
import type { Card } from "../b1/card";
import { closeCardSession, useCardSession } from "../b1/card-session";
import { startSession } from "../b1/start-session";
import { changeAndFocus } from "../lib/change-and-focus";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";
import { FlashcardSession } from "./flashcard-session";
import { FlashcardStart } from "./flashcard-start";
import { FlashcardSummary } from "./flashcard-summary";

/** The start screen of a deck or of the mixed session, the running session, or its summary. */
export function Flashcards({
  deckId,
  cards,
  deckTitle,
  keyArea,
}: {
  deckId: string; // or MIXED
  cards: Card[];
  deckTitle?: (card: Card) => string | undefined; // only in a mixed session
  keyArea: RefObject<HTMLElement | null>;
}) {
  const session = useCardSession(deckId);
  const progress = useProgress()?.progress;
  const today = useToday();
  const heading = useRef<HTMLHeadingElement>(null); // of what is on screen

  function handleStart(newCount: number) {
    if (!progress || !today) return;
    changeAndFocus(
      () => startSession(deckId, cards, progress, today, newCount),
      heading,
    );
  }

  if (!session || !progress || !today) {
    return (
      <FlashcardStart
        deckId={deckId}
        cards={cards}
        progress={progress}
        today={today}
        headingRef={heading}
        onStart={handleStart}
      />
    );
  }
  const card = cards.find(({ id }) => id === session.cardIds[session.position]);
  if (!card) {
    return (
      <FlashcardSummary
        session={session}
        headingRef={heading}
        onClose={() => changeAndFocus(closeCardSession, heading)}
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
