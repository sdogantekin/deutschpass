import { useSyncExternalStore } from "react";
import { createStore } from "../lib/store";
import type { Card } from "./card";
import { gameWord, stateOf } from "./game";

export type GameRound = {
  cards: Card[]; // not their ids, so that this file does not need the decks (D67)
  position: number; // cards.length: the round is over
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

/** The ids of the words of the round before, also after it was closed. */
export function lastWords(): string[] {
  return last;
}

/** The state of one word of a round, by default the one on the screen. */
export function wordState(round: GameRound, index = round.position) {
  return stateOf(gameWord(round.cards[index].de)!, round.guesses[index]);
}

export function startGame(cards: Card[]): void {
  last = cards.map(({ id }) => id);
  store.set({ cards, position: 0, guesses: cards.map(() => []) });
}

/** The round after this guess, or null if the guess changes nothing. */
export function withGuess(round: GameRound, letter: string): GameRound | null {
  const { cards, position, guesses } = round;
  if (
    position === cards.length ||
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
  if (!round || round.position === round.cards.length) return;
  if (wordState(round).end) store.set({ ...round, position: round.position + 1 });
}

/** So that an old result does not come back. A running round stays. */
export function closeFinishedGame(): void {
  const round = store.get();
  if (round?.position === round?.cards.length) store.set(null);
}
