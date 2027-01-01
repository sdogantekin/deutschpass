import { router } from "expo-router";
import { useEffect, useRef } from "react";
import type { View } from "react-native";
import { MIXED, type Card } from "../../../src/b1/card";
import { startCardSession, useCardSession } from "../../../src/b1/card-session";
import { DECKS } from "../../../src/b1/decks";
import { mixDecks } from "../../../src/b1/selection";
import { startSession } from "../../../src/b1/start-session";
import { firstTap } from "../first-tap";
import { useChangeAndFocus } from "../scroll";
import { findVoice } from "../speech";
import { useLearner } from "../use-learner";
import { FlashcardSession } from "./flashcard-session";
import { FlashcardStart } from "./flashcard-start";
import { FlashcardSummary } from "./flashcard-summary";

/** A deck or the mixed deck: its start screen, the running session, or the report. */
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
  cards: Card[]; // the new ones in the order of a session
  deckTitle?: (card: Card) => string | undefined; // only in a mixed session
}) {
  const session = useCardSession(deckId);
  const { progress, today } = useLearner();
  const changeAndFocus = useChangeAndFocus();
  const heading = useRef<View>(null); // of what is on screen
  useEffect(findVoice, []); // so that it is known before the first card

  function handleStart(newCount: number) {
    changeAndFocus(() => startSession(deckId, cards, progress, today, newCount), heading, "top");
  }

  function handleMoreCards(newCount: number) {
    if (deckId === MIXED) return handleStart(newCount);
    const mixed = mixDecks(DECKS, progress.cards);
    // In the place of this screen, so that nobody goes back into the finished session.
    if (startSession(MIXED, mixed, progress, today, newCount)) router.replace("/mixed");
  }

  if (!session) {
    return (
      <FlashcardStart
        isMixed={deckId === MIXED}
        description={description}
        cards={cards}
        progress={progress}
        today={today}
        onStart={(newCount) => firstTap(() => handleStart(newCount))}
      />
    );
  }
  const card = cards.find(({ id }) => id === session.cardIds[session.position]);
  if (!card) {
    return (
      <FlashcardSummary
        session={session}
        title={title}
        cards={cards}
        progress={progress}
        today={today}
        headingRef={heading}
        onPractice={(cardIds) =>
          firstTap(() =>
            changeAndFocus(() => startCardSession(deckId, cardIds, true), heading, "top"),
          )
        }
        onMoreCards={(newCount) => firstTap(() => handleMoreCards(newCount))}
      />
    );
  }
  return (
    <FlashcardSession
      session={session}
      card={card}
      cards={cards}
      deckTitle={deckTitle}
      progress={progress}
      today={today}
      heading={heading}
      changeAndFocus={changeAndFocus}
    />
  );
}
