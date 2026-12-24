import { streakOn } from "../b1/daily";
import { useT } from "../i18n";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";

/** Days in a row with word cards or mini lessons. Nothing without any. */
export function Streak() {
  const t = useT();
  const progress = useProgress()?.progress;
  const today = useToday();
  const days = progress && today ? streakOn(progress, today) : 0;
  if (days === 0) return null;

  return (
    <p className="flex items-center gap-1.5 text-lg font-bold">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 fill-red">
        <path d="M13 2c1 4 6 6.5 6 12a7 7 0 0 1-14 0c0-3 1.5-5 3-6.5 0 2 .7 3 2 3.5C9.5 7.5 11 4.5 13 2Z" />
      </svg>
      <span aria-hidden="true">{t("pages.b1.streak", { count: days })}</span>
      <span className="sr-only">{t("streak", { count: days })}</span>
    </p>
  );
}
