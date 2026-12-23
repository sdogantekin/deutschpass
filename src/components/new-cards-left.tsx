import { newCardsLeft } from "../b1/daily";
import { useT } from "../i18n";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";

/** Announced when it changes, because the limit is chosen further down the page. */
export function NewCardsLeft() {
  const t = useT();
  const progress = useProgress()?.progress;
  const today = useToday();
  const left =
    progress && today
      ? newCardsLeft(progress.cardDay, progress.newCardLimit, today)
      : "…";

  return <p role="status">{t("newCardLimit.left", { number: left })}</p>;
}
