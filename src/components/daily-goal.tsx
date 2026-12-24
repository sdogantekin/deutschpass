import { useId } from "react";
import { chooseNewCardGoal } from "../b1/actions";
import { NEW_CARD_GOALS, type NewCardGoal } from "../b1/card";
import { ALL_CARDS } from "../b1/decks";
import { cardsForToday } from "../b1/selection";
import { useT } from "../i18n";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";
import { Select } from "./select";

/** The number of new cards per day, for all decks together. Rarely changed, so closed. */
export function DailyGoal() {
  const t = useT();
  const id = useId();
  const progress = useProgress()?.progress;
  const today = useToday();

  if (progress && today && cardsForToday(ALL_CARDS, progress, today).unseen === 0) {
    return null;
  }

  return (
    <details className="mt-6 wrap-break-word">
      <summary className="min-h-11 cursor-pointer py-2.5 font-bold">
        {t("dailyGoal.perDay", { goal: progress?.newCardLimit ?? "…" })}
      </summary>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <label htmlFor={id}>{t("dailyGoal.label")}</label>
        <Select
          id={id}
          aria-describedby={`${id}-hint`}
          disabled={!progress}
          value={progress?.newCardLimit ?? ""}
          onChange={(event) =>
            chooseNewCardGoal(Number(event.target.value) as NewCardGoal)
          }
        >
          {!progress && <option value="">…</option>}
          {NEW_CARD_GOALS.map((number) => (
            <option key={number} value={number}>
              {number}
            </option>
          ))}
        </Select>
      </div>
      <p id={`${id}-hint`} className="mt-2 text-muted">
        {t("dailyGoal.hint")}
      </p>
    </details>
  );
}
