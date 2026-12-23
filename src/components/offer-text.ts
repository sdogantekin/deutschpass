import type { useT } from "../i18n";

/** "4 to repeat, 10 new cards", without a part that is 0. */
export function offerText(
  t: ReturnType<typeof useT>,
  { due, fresh }: { due: number; fresh: number },
): string {
  return [
    ...(due > 0 ? [t("pages.cards.mixed.due", { number: due })] : []),
    ...(fresh > 0 ? [t("pages.cards.mixed.new", { count: fresh })] : []),
  ].join(", ");
}
