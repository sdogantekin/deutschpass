import { useRef, type MouseEvent, type ReactNode } from "react";
import { ignoreSecondClick, isFirstClick } from "../lib/double-click";

/**
 * For content that changes on a click. The second click of a double click
 * counts only on the control that got the first one. So fast clicks on "Next"
 * work, but a double click on "Start" does not skip the first question.
 */
export function DoubleClickGuard({ children }: { children: ReactNode }) {
  const lastControl = useRef<Element>(null);

  function handleClickCapture(event: MouseEvent) {
    const control = (event.target as Element).closest("button, label");
    if (!isFirstClick(event) && control !== lastControl.current) {
      ignoreSecondClick(event);
    } else {
      lastControl.current = control;
    }
  }

  return <div onClickCapture={handleClickCapture}>{children}</div>;
}
