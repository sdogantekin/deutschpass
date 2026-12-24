import type { Progress } from "../progress/progress";
import type { Card } from "./card";
import { isDue, stageOf } from "./srs";

/** Each card is new, learning, or known. A learning or known card can also be due. */
export function deckStats(
  cards: Pick<Card, "id">[],
  saved: Progress["cards"],
  today: string,
): { new: number; learning: number; known: number; due: number } {
  const stats = { new: 0, learning: 0, known: 0, due: 0 };
  for (const { id } of cards) {
    stats[stageOf(saved[id])] += 1;
    if (isDue(saved[id], today)) stats.due += 1;
  }
  return stats;
}
