import { useLayoutEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { isFirstClick } from "../lib/double-click";

/**
 * For content that changes on a click. The second click of a double click
 * counts only on the control that got the first one. So fast clicks on "Next"
 * work, but a double click on "Start" does not skip the first question.
 *
 * With `minGapMs`, a click on another control within this time is also ignored,
 * for phones that report both taps of a double tap as single clicks. The first
 * tap can also be on the link that opened the page.
 */
export function DoubleClickGuard({
  minGapMs = 0,
  children,
}: {
  minGapMs?: number;
  children: ReactNode;
}) {
  const lastControl = useRef<Element>(null);
  const lastTime = useRef(-Infinity);

  useLayoutEffect(() => {
    lastTime.current = new Event("mount").timeStamp; // the same clock as clicks
  }, []);

  function handleClickCapture(event: MouseEvent) {
    const control = (event.target as Element).closest("a, button, label");
    const isSecond =
      !isFirstClick(event) ||
      // Keyboard clicks have `detail` 0.
      (event.detail > 0 && event.timeStamp - lastTime.current < minGapMs);
    if (isSecond && control !== lastControl.current) {
      event.preventDefault();
      event.stopPropagation();
    } else {
      lastControl.current = control;
      lastTime.current = event.timeStamp;
    }
  }

  return <div onClickCapture={handleClickCapture}>{children}</div>;
}
