import { EXTRA_NEW_CARDS } from "../b1/daily";
import type { cardsForToday } from "../b1/selection";
import type { useT } from "../i18n";

/** "10 new words, 4 to repeat", without a part that is 0. */
export function offerText(
  t: ReturnType<typeof useT>,
  { due, fresh }: { due: number; fresh: number },
): string {
  return [
    ...(fresh > 0 ? [t("offer.new", { count: fresh })] : []),
    ...(due > 0 ? [t("offer.due", { number: due })] : []),
  ].join(", ");
}

/** About all cards of today, the same on the B1 page and the home page. */
export function todayText(
  t: ReturnType<typeof useT>,
  offer: ReturnType<typeof cardsForToday>,
  done: number, // cards rated today
): string {
  if (offer.due + offer.fresh > 0) {
    const cards = offerText(t, offer);
    // Before the first card, the same numbers explain the total.
    return done > 0 ? t("pages.b1.left", { cards }) : cards;
  }
  if (extraCards(offer) > 0) return t("pages.b1.done");
  return t(done > 0 ? "pages.deck.done.heading" : "pages.b1.nothingDue");
}

/** New cards that the user can add once nothing is left for today. */
export function extraCards({
  due,
  fresh,
  unseen,
}: ReturnType<typeof cardsForToday>): number {
  return due + fresh === 0 ? Math.min(EXTRA_NEW_CARDS, unseen) : 0;
}
