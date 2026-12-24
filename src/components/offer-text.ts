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
