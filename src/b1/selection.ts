import { shuffle } from "../lib/shuffle";
import type { Progress } from "../progress/progress";
import type { Card } from "./card";
import { newCardsLeft } from "./daily";
import { isDue } from "./srs";

/** Returns card ids of one deck. A session is `due` followed by `fresh`. */
export function selectCards(
  cards: Card[],
  progress: Pick<Progress, "cards" | "cardDay" | "newCardLimit">,
  today: string,
  random: () => number,
): { due: string[]; fresh: string[] } {
  const saved = progress.cards;
  const ids = cards.map(({ id }) => id);
  const due = ids.filter((id) => isDue(saved[id], today));
  const fresh = ids.filter((id) => saved[id] === undefined);
  return {
    // Sorting keeps the shuffled order within the same day.
    due: shuffle(due, random).sort((a, b) =>
      compareDays(saved[a].due, saved[b].due),
    ),
    fresh: fresh.slice(
      0,
      newCardsLeft(progress.cardDay, progress.newCardLimit, today),
    ),
  };
}

function compareDays(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}
