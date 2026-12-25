import { shuffle } from "../lib/shuffle";
import type { Progress } from "../progress/progress";
import type { Card, DeckFile } from "./card";
import { newCardsLeft } from "./daily";
import { isDue } from "./srs";
import { deckStats } from "./stats";

/** Due cards in one session, so that it has an end after a long break (D40). */
export const MAX_DUE = 40;

/** What a start screen offers: due cards, new cards up to the goal, and all new cards. */
export function cardsForToday(
  cards: Pick<Card, "id">[],
  progress: Pick<Progress, "cards" | "cardDay">,
  today: string,
): { due: number; fresh: number; unseen: number } {
  const { due, new: unseen } = deckStats(cards, progress.cards, today);
  const left = newCardsLeft(progress.cardDay, today);
  return { due, fresh: Math.min(unseen, left), unseen };
}

/** The goal is about new cards, so there can still be cards to repeat. */
export function isDayDone(
  cards: Pick<Card, "id">[],
  progress: Pick<Progress, "cards" | "cardDay">,
  today: string,
): boolean {
  return (
    newCardsLeft(progress.cardDay, today) === 0 &&
    cardsForToday(cards, progress, today).due === 0
  );
}

/**
 * The bar of today. It never goes back: a rated card moves from the rest to
 * `done`, and an extra new card adds 1 to both. Only a new day lowers
 * it (D43).
 */
export function todayBar(
  cards: Pick<Card, "id">[],
  progress: Pick<Progress, "cards" | "cardDay" | "cardsByDay">,
  today: string,
): { done: number; total: number } {
  const done = progress.cardsByDay[today] ?? 0;
  const { due, fresh } = cardsForToday(cards, progress, today);
  return { done, total: done + due + fresh };
}

/**
 * All cards of all decks. The new ones take turns, one of each deck, and the deck
 * with the fewest started cards comes first. So every deck gets its turn (D40).
 */
export function mixDecks(decks: DeckFile[], saved: Progress["cards"]): Card[] {
  const isNew = ({ id }: Card) => saved[id] === undefined;
  const started = decks
    .flatMap(({ cards }) => cards)
    .filter((card) => !isNew(card));
  const fresh = decks
    .map(({ cards, order }) => {
      const unseen = cards.filter(isNew);
      return { unseen, order, started: cards.length - unseen.length };
    })
    .sort((a, b) => a.started - b.started || a.order - b.order)
    .flatMap(({ unseen }) => unseen.map((card, turn) => ({ card, turn })))
    .sort((a, b) => a.turn - b.turn) // keeps the order of the decks in a turn
    .map(({ card }) => card);
  return [...fresh, ...started];
}

/** Returns card ids. A session is `due` followed by `fresh`. */
export function selectCards(
  cards: Card[],
  saved: Progress["cards"],
  newCount: number,
  today: string,
  random: () => number,
): { due: string[]; fresh: string[] } {
  const ids = cards.map(({ id }) => id);
  const due = ids.filter((id) => isDue(saved[id], today));
  const fresh = ids.filter((id) => saved[id] === undefined);
  return {
    // Sorting keeps the shuffled order within the same day.
    due: shuffle(due, random)
      .sort((a, b) => compareDays(saved[a].due, saved[b].due))
      .slice(0, MAX_DUE),
    fresh: fresh.slice(0, newCount),
  };
}

function compareDays(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}
