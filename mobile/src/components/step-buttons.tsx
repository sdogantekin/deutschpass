import { useT } from "../../../src/i18n";
import { Button } from "./button";
import { SideBySide } from "./side-by-side";

/** Previous and next question. Without a handler, the button is disabled. */
export function StepButtons({
  onPrevious,
  onNext,
  nextLabel,
}: {
  onPrevious?: () => void;
  onNext?: () => void;
  nextLabel?: string;
}) {
  const t = useT();

  return (
    <SideBySide>
      <Button disabled={!onPrevious} onPress={onPrevious}>
        {t("question.previous")}
      </Button>
      <Button disabled={!onNext} onPress={onNext}>
        {nextLabel ?? t("question.next")}
      </Button>
    </SideBySide>
  );
}
