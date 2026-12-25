import { shuffle } from "../lib/shuffle";
import type { Progress } from "../progress/progress";
import type { Card } from "./card";

// The rules of the word game (D61). Everything is compared in lower case, and never
// with toUpperCase() on a whole word: "ß" would become "SS".

export const WORDS = 5; // in a round
export const MAX_WRONG = 6; // letters, then the word is over
export const LETTERS = [..."abcdefghijklmnopqrstuvwxyzäöüß"];

const SUITABLE = /^(?:sich )?([A-Za-zÄÖÜäöüß]{4,12})$/;

/** The part to guess, without "sich". Null if the word does not suit the game. */
export function gameWord(de: string): string | null {
  return SUITABLE.exec(de)?.[1] ?? null;
}

/**
 * The ids of the cards for a round. New cards only fill up, and the words of the
 * last round come only if there are no others of their kind.
 */
export function chooseWords(
  cards: Pick<Card, "id" | "de">[],
  saved: Progress["cards"],
  last: string[],
  random: () => number,
): string[] {
  const rank = (id: string) => (saved[id] ? 0 : 2) + (last.includes(id) ? 1 : 0);
  const ids = cards.filter(({ de }) => gameWord(de)).map(({ id }) => id);
  return shuffle(ids, random)
    .sort((a, b) => rank(a) - rank(b)) // keeps the shuffled order
    .slice(0, WORDS);
}

/** The letter of a key of the real keyboard, or null. */
export function letterOf(key: string): string | null {
  if (key === "ı" || key === "İ") return "i"; // of a Turkish keyboard
  const letter = key.toLowerCase();
  return LETTERS.includes(letter) ? letter : null;
}

/** For the screen. Few learners know the capital "ẞ". */
export function capital(letter: string): string {
  return letter === "ß" ? letter : letter.toUpperCase();
}

/** `guesses`: different letters, in lower case. */
export function stateOf(
  word: string,
  guesses: string[],
): { wrong: number; end: "solved" | "lost" | null } {
  const letters = [...word.toLowerCase()];
  const wrong = guesses.filter((letter) => !letters.includes(letter)).length;
  if (wrong >= MAX_WRONG) return { wrong, end: "lost" };
  const isSolved = letters.every((letter) => guesses.includes(letter));
  return { wrong, end: isSolved ? "solved" : null };
}
