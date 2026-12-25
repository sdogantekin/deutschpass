import { useSyncExternalStore } from "react";
import { createStore } from "../lib/store";
import type { Rating } from "./card";

export type CardSession = {
  deckId: string; // or MIXED
  startedAt: number; // ms, only for the duration in events
  cardIds: string[]; // grows by one with every Again
  position: number; // cardIds.length: the session is over
  flipped: boolean;
  // By card id: the first rating in this session, as the user chose it.
  ratings: Partial<Record<string, Rating>>;
  practice: boolean; // a round with the words with "No", which saves nothing (D41)
};

// In memory: survives navigation and a language switch, but not a reload (D35).
const store = createStore<CardSession | null>(null);

/** Null if there is no session for this deck. */
export function useCardSession(deckId: string): CardSession | null {
  const session = useSyncExternalStore(store.subscribe, store.get, () => null);
  return session?.deckId === deckId ? session : null;
}

/** Replaces a session of another deck. */
export function startCardSession(
  deckId: string,
  cardIds: string[],
  practice = false,
): void {
  store.set({
    deckId,
    startedAt: Date.now(),
    cardIds,
    position: 0,
    flipped: false,
    ratings: {},
    practice,
  });
}

/** Shows the back. A second call does not turn the card over again. */
export function flipCard(): void {
  const session = store.get();
  if (!session || session.flipped) return;
  if (session.position === session.cardIds.length) return;
  store.set({ ...session, flipped: true });
}

/** Ignored until the card is flipped, so a double click skips no card. */
export function nextCard(rating: Rating): void {
  const session = store.get();
  if (!session?.flipped) return;
  const { cardIds, position, ratings } = session;
  store.set({
    ...session,
    cardIds: rating === "again" ? [...cardIds, cardIds[position]] : cardIds,
    position: position + 1,
    flipped: false,
    ratings: isRepeat(session)
      ? ratings
      : { ...ratings, [cardIds[position]]: rating },
  });
}

/** True if the card on screen came back after Again. Save it as Again then (D34, D64). */
export function isRepeat({ cardIds, position }: CardSession): boolean {
  return cardIds.slice(0, position).includes(cardIds[position]);
}

/**
 * Ends a finished session or a practice round, because both would hide cards that
 * are due. Leaves a running session alone, for every deck.
 */
export function closeOldSession(): void {
  const session = store.get();
  if (!session) return;
  if (session.practice || session.position === session.cardIds.length) {
    store.set(null);
  }
}
