// The only file in this module that changes the progress (D36). It sends no
// events: the components that call these functions do.

import { localDay } from "../lib/day";
import { updateProgress, type Progress } from "../progress";
import type { NewCardGoal, Rating } from "./card";
import { afterRating } from "./daily";
import { isDue, rate } from "./srs";

/**
 * Changes nothing if the card was already rated and is not due, for example in
 * a second tab. Only Again always counts, because repeats need it. Returns the
 * progress after the rating.
 */
export function rateCard(cardId: string, rating: Rating): Progress {
  const today = localDay(Date.now());
  let after!: Progress;
  updateProgress((progress) => {
    after = progress;
    const card = progress.cards[cardId];
    // After any rating a card is due tomorrow or later, so a repeat does not count.
    const isFirstToday = !card || isDue(card, today);
    if (!isFirstToday && rating !== "again") return progress;
    const { cardsByDay } = progress;
    after = {
      ...progress,
      cards: { ...progress.cards, [cardId]: rate(card, rating, today) },
      cardDay: afterRating(progress.cardDay, card === undefined, today),
      cardsByDay: isFirstToday
        ? { ...cardsByDay, [today]: (cardsByDay[today] ?? 0) + 1 }
        : cardsByDay,
    };
    return after;
  });
  return after;
}

export function chooseNewCardGoal(goal: NewCardGoal): void {
  updateProgress((progress) =>
    progress.newCardLimit === goal
      ? progress
      : { ...progress, newCardLimit: goal },
  );
}

/** All exercises of a tip are answered. A repeated round keeps the first day (D57). */
export function completeTip(slug: string): void {
  updateProgress((progress) =>
    progress.tips[slug]
      ? progress
      : {
          ...progress,
          tips: { ...progress.tips, [slug]: localDay(Date.now()) },
        },
  );
}
