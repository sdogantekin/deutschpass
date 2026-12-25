import { useSyncExternalStore } from "react";
import { createStore } from "../lib/store";
import type { Card } from "./card";
import { ALL_CARDS } from "./decks";
import { gameWord, stateOf } from "./game";

export type GameRound = {
  cardIds: string[];
  position: number; // cardIds.length: the round is over
  guesses: string[][]; // for each word, the letters in the order of the guesses
};

// In memory: survives a language switch, but not a reload (D61).
const store = createStore<GameRound | null>(null);
let last: string[] = [];

export function useGame(): GameRound | null {
  return useSyncExternalStore(store.subscribe, store.get, () => null);
}

/** For event handlers: newer than the last render, if keys come very quickly. */
export function currentGame(): GameRound | null {
  return store.get();
}

/** The words of the round before, also after it was closed. */
export function lastWords(): string[] {
  return last;
}

export function gameCard(id: string): Card {
  return ALL_CARDS.find((card) => card.id === id)!;
}

/** The state of one word of a round, by default the one on the screen. */
export function wordState(round: GameRound, index = round.position) {
  return stateOf(gameWord(gameCard(round.cardIds[index]).de)!, round.guesses[index]);
}

export function startGame(cardIds: string[]): void {
  last = cardIds;
  store.set({ cardIds, position: 0, guesses: cardIds.map(() => []) });
}

/** The round after this guess, or null if the guess changes nothing. */
export function withGuess(round: GameRound, letter: string): GameRound | null {
  const { cardIds, position, guesses } = round;
  if (
    position === cardIds.length ||
    guesses[position].includes(letter) ||
    wordState(round).end
  ) {
    return null;
  }
  return {
    ...round,
    guesses: guesses.map((letters, index) =>
      index === position ? [...letters, letter] : letters,
    ),
  };
}

/** False if the letter was already guessed, or the word is over. */
export function guessLetter(letter: string): boolean {
  const round = store.get();
  const next = round && withGuess(round, letter);
  if (!next) return false;
  store.set(next);
  return true;
}

/** Ignored before the end of the word, so that a double tap skips nothing. */
export function nextWord(): void {
  const round = store.get();
  if (!round || round.position === round.cardIds.length) return;
  if (wordState(round).end) store.set({ ...round, position: round.position + 1 });
}

/** So that an old result does not come back. A running round stays. */
export function closeFinishedGame(): void {
  const round = store.get();
  if (round?.position === round?.cardIds.length) store.set(null);
}
