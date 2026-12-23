import { useId } from "react";
import { chooseNewCardLimit } from "../b1/actions";
import { NEW_CARD_LIMITS, type NewCardLimit } from "../b1/card";
import { useT } from "../i18n";
import { useProgress } from "../progress";
import { Select } from "./select";

export function NewCardLimitChoice() {
  const t = useT();
  const id = useId();
  const progress = useProgress()?.progress;

  return (
    <div>
      <label htmlFor={id} className="text-lg font-bold">
        {t("newCardLimit.label")}
      </label>
      <p id={`${id}-hint`} className="mt-1 text-muted">
        {t("newCardLimit.hint")}
      </p>
      <div className="mt-3">
        <Select
          id={id}
          aria-describedby={`${id}-hint`}
          disabled={!progress}
          value={progress?.newCardLimit ?? ""}
          onChange={(event) =>
            chooseNewCardLimit(Number(event.target.value) as NewCardLimit)
          }
        >
          {!progress && <option value="">…</option>}
          {NEW_CARD_LIMITS.map((limit) => (
            <option key={limit} value={limit}>
              {limit}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
