import type { MouseEvent } from "react";
import { useT } from "../i18n";

const STYLE =
  "min-h-12 flex-1 rounded-xl border-2 border-link px-4 py-2 font-bold text-link disabled:border-line disabled:text-muted";

/** Previous and next question. Without a handler, the button is disabled. */
export function StepButtons({
  onPrevious,
  onNext,
  nextLabel,
}: {
  onPrevious?: () => void;
  onNext?: (event: MouseEvent) => void;
  nextLabel?: string;
}) {
  const t = useT();

  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <button
        type="button"
        disabled={!onPrevious}
        onClick={onPrevious}
        className={STYLE}
      >
        {t("question.previous")}
      </button>
      <button
        type="button"
        disabled={!onNext}
        onClick={onNext}
        className={STYLE}
      >
        {nextLabel ?? t("question.next")}
      </button>
    </div>
  );
}
