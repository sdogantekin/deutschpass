// The one file in this module that sends an event, because more than one
// component starts sessions (D40). Call it only in a click handler,
// or for a start request, which comes from one (D46).

import { track } from "../analytics";
import type { Progress } from "../progress";
import type { Card } from "./card";
import { startCardSession } from "./card-session";
import { newCardsLeft } from "./daily";
import { selectCards } from "./selection";

/** False if there is nothing to practice. Then no session starts. */
export function startSession(
  deckId: string,
  cards: Card[],
  progress: Progress,
  today: string,
  newCount: number,
): boolean {
  const { due, fresh } = selectCards(
    cards,
    progress.cards,
    newCount,
    today,
    Math.random,
  );
  if (due.length + fresh.length === 0) return false;
  startCardSession(deckId, [...due, ...fresh]);
  track("flashcard_session_started", {
    deck_id: deckId,
    due_count: due.length,
    new_count: fresh.length,
    beyond_goal:
      fresh.length > newCardsLeft(progress.cardDay, progress.newCardLimit, today),
  });
  return true;
}
