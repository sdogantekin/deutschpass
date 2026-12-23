import { useId } from "react";
import { chooseNewCardGoal } from "../b1/actions";
import { NEW_CARD_GOALS, type NewCardGoal } from "../b1/card";
import { newCardsOn } from "../b1/daily";
import { DECKS } from "../b1/decks";
import { cardsForToday } from "../b1/selection";
import { useT } from "../i18n";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";
import { Select } from "./select";

const ALL_CARDS = DECKS.flatMap(({ cards }) => cards);

/** The new cards of today for all decks together, and the choice of the goal. */
export function DailyGoal() {
  const t = useT();
  const id = useId();
  const progress = useProgress()?.progress;
  const today = useToday();

  if (progress && today && cardsForToday(ALL_CARDS, progress, today).unseen === 0) {
    return <p>{t("dailyGoal.allStarted")}</p>;
  }

  const goal = progress?.newCardLimit;
  const done = progress && today ? newCardsOn(progress.cardDay, today) : null;
  const percent = goal && done ? Math.min((done / goal) * 100, 100) : 0;

  return (
    <>
      {/* Announced when the goal is changed below. */}
      <p role="status" className="text-lg font-bold">
        {t("dailyGoal.today", { number: done ?? "…", goal: goal ?? "…" })}
      </p>
      <div
        aria-hidden="true"
        className="mt-2 h-4 overflow-hidden rounded-full border-2 border-muted bg-card"
      >
        <div className="h-full bg-correct forced-colors:bg-[Highlight]" style={{ width: `${percent}%` }} />
      </div>
      <p id={`${id}-hint`} className="mt-2 text-muted">
        {t("dailyGoal.hint")}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <label htmlFor={id} className="font-bold">
          {t("dailyGoal.change")}
        </label>
        <Select
          id={id}
          aria-describedby={`${id}-hint`}
          disabled={!progress}
          value={goal ?? ""}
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
    </>
  );
}
