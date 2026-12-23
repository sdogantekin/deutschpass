// The only file in this module that changes the progress (D36). It sends no
// events: the components that call these functions do.

import { localDay } from "../lib/day";
import { updateProgress } from "../progress";
import type { NewCardGoal, Rating } from "./card";
import { afterRating } from "./daily";
import { isDue, rate } from "./srs";

/**
 * Changes nothing if the card was already rated and is not due, for example in
 * a second tab. Only Again always counts, because repeats need it.
 */
export function rateCard(cardId: string, rating: Rating): void {
  const today = localDay(Date.now());
  updateProgress((progress) => {
    const card = progress.cards[cardId];
    if (card && !isDue(card, today) && rating !== "again") return progress;
    return {
      ...progress,
      cards: { ...progress.cards, [cardId]: rate(card, rating, today) },
      cardDay: afterRating(progress.cardDay, card === undefined, today),
    };
  });
}

export function chooseNewCardGoal(goal: NewCardGoal): void {
  updateProgress((progress) =>
    progress.newCardLimit === goal
      ? progress
      : { ...progress, newCardLimit: goal },
  );
}
