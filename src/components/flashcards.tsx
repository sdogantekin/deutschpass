import { useRef, type RefObject } from "react";
import { track } from "../analytics";
import type { DeckFile } from "../b1/card";
import {
  closeCardSession,
  startCardSession,
  useCardSession,
} from "../b1/card-session";
import { newCardsLeft } from "../b1/daily";
import { selectCards } from "../b1/selection";
import { changeAndFocus } from "../lib/change-and-focus";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";
import { FlashcardSession } from "./flashcard-session";
import { FlashcardStart } from "./flashcard-start";
import { FlashcardSummary } from "./flashcard-summary";

/** The start screen of a deck, the running session, or its summary. */
export function Flashcards({
  deck,
  keyArea,
}: {
  deck: DeckFile;
  keyArea: RefObject<HTMLElement | null>;
}) {
  const session = useCardSession(deck.id);
  const progress = useProgress()?.progress;
  const today = useToday();
  const heading = useRef<HTMLHeadingElement>(null); // of what is on screen

  function handleStart(newCount: number) {
    if (!progress || !today) return;
    const { due, fresh } = selectCards(
      deck.cards,
      progress.cards,
      newCount,
      today,
      Math.random,
    );
    if (due.length + fresh.length === 0) return;
    changeAndFocus(() => startCardSession(deck.id, [...due, ...fresh]), heading);
    track("flashcard_session_started", {
      deck_id: deck.id,
      due_count: due.length,
      new_count: fresh.length,
      beyond_goal:
        fresh.length > newCardsLeft(progress.cardDay, progress.newCardLimit, today),
    });
  }

  if (!session || !progress || !today) {
    return (
      <FlashcardStart
        deck={deck}
        progress={progress}
        today={today}
        headingRef={heading}
        onStart={handleStart}
      />
    );
  }
  const card = deck.cards.find(
    ({ id }) => id === session.cardIds[session.position],
  );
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
      saved={progress.cards[card.id]}
      today={today}
      heading={heading}
      keyArea={keyArea}
    />
  );
}
