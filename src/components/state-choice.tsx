import { useId } from "react";
import { useLocation } from "react-router";
import { track } from "../analytics";
import { chooseState } from "../citizenship/actions";
import { STATE_CODES, type StateCode } from "../citizenship/question";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { useProgress } from "../progress";
import { MarkGerman } from "./mark-german";
import { Select } from "./select";

export function StateChoice() {
  const t = useT();
  const id = useId();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const progress = useProgress()?.progress;

  const states = STATE_CODES.map((code) => ({
    code,
    name: t(`states.${code}`),
  })).sort((a, b) => a.name.localeCompare(b.name, language));

  // Browsers fire this only when the value really changes.
  function handleChange(state: StateCode) {
    chooseState(state);
    track("state_selected", { state });
  }

  return (
    <div>
      <label htmlFor={id} className="text-lg font-bold">
        {t("stateChoice.label")}
      </label>
      <p id={`${id}-hint`} className="mt-1 text-muted">
        <MarkGerman>{t("stateChoice.hint")}</MarkGerman>
      </p>
      <div className="mt-3">
        <Select
          id={id}
          aria-describedby={`${id}-hint`}
          disabled={!progress}
          value={progress?.state ?? ""}
          onChange={(event) => handleChange(event.target.value as StateCode)}
        >
          <option value="" disabled>
            {t(progress ? "stateChoice.none" : "stateChoice.loading")}
          </option>
          {states.map(({ code, name }) => (
            // The Turkish texts use the German names.
            <option
              key={code}
              value={code}
              lang={language === "tr" ? "de" : undefined}
            >
              {name}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
