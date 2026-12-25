import { EXTRA_NEW_CARDS } from "../b1/daily";
import { MAX_DUE, type cardsForToday } from "../b1/selection";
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

/** The start button: the cards of the session that it starts (D53). */
export function startText(
  t: ReturnType<typeof useT>,
  offer: ReturnType<typeof cardsForToday>,
  isFirst: boolean, // none of these cards is started
): string {
  const { due, fresh } = offer;
  const extra = extraCards(offer);
  if (extra > 0) return t("pages.deck.done.more", { count: extra });
  if (isFirst) return t("pages.deck.start.first", { count: fresh });
  if (due === 0) return t("pages.deck.start.new", { count: fresh });
  // Not all cards of today, so the button does not say so.
  if (due > MAX_DUE) {
    return t("pages.deck.start.some", { count: MAX_DUE + fresh });
  }
  return t("pages.deck.start.today", { count: due + fresh });
}

/** About all cards of today, on the B1 page. */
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
  // Without new cards, a day can also have no cards at all.
  const isDone = done > 0 || offer.unseen > 0;
  return t(isDone ? "pages.b1.done" : "pages.b1.nothingDue");
}

/** New cards that the user can add once nothing is left for today. */
export function extraCards({
  due,
  fresh,
  unseen,
}: ReturnType<typeof cardsForToday>): number {
  return due + fresh === 0 ? Math.min(EXTRA_NEW_CARDS, unseen) : 0;
}
