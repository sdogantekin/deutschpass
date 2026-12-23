import { shuffle } from "../lib/shuffle";
import type { Progress } from "../progress/progress";
import type { Card } from "./card";
import { newCardsLeft } from "./daily";
import { isDue } from "./srs";
import { deckStats } from "./stats";

/** What a start screen offers: due cards, new cards up to the goal, and all new cards. */
export function cardsForToday(
  cards: Card[],
  progress: Pick<Progress, "cards" | "cardDay" | "newCardLimit">,
  today: string,
): { due: number; fresh: number; unseen: number } {
  const { due, new: unseen } = deckStats(cards, progress.cards, today);
  const left = newCardsLeft(progress.cardDay, progress.newCardLimit, today);
  return { due, fresh: Math.min(unseen, left), unseen };
}

/** Returns card ids of one deck. A session is `due` followed by `fresh`. */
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
    due: shuffle(due, random).sort((a, b) =>
      compareDays(saved[a].due, saved[b].due),
    ),
    fresh: fresh.slice(0, newCount),
  };
}

function compareDays(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}
