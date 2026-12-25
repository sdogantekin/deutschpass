import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { isFirstClick } from "../lib/double-click";

/**
 * For content that changes on a click. The second click of a double click
 * counts only on the control that got the first one. So fast clicks on "Next"
 * work, but a double click on "Start" does not skip the first question.
 *
 * With `minGapMs`, a click on another control within this time is also ignored,
 * for phones that report both taps of a double tap as single clicks. The first
 * tap can also be on the link that opened the page, and the second one on a link
 * in the header or footer that moves under the finger. So it watches the whole
 * page, not only the children. Two different options within this time both count:
 * a tap on an option moves nothing under the finger.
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

  function handleClickCapture(event: MouseEvent | ReactMouseEvent) {
    // The article is a flashcard: a click on it shows the answer.
    const control = (event.target as Element).closest("a, button, label, article");
    const isSecond =
      !isFirstClick(event) ||
      // Keyboard clicks have `detail` 0.
      (event.detail > 0 &&
        event.timeStamp - lastTime.current < minGapMs &&
        !(control?.matches("label") && lastControl.current?.matches("label")));
    if (isSecond && control !== lastControl.current) {
      event.preventDefault();
      event.stopPropagation();
    } else {
      lastControl.current = control;
      lastTime.current = event.timeStamp;
    }
  }

  const handleWindowClick = useEffectEvent(handleClickCapture);

  useLayoutEffect(() => {
    if (minGapMs === 0) return;
    lastTime.current = new Event("mount").timeStamp; // the same clock as clicks
    const listener = (event: MouseEvent) => handleWindowClick(event);
    window.addEventListener("click", listener, true);
    return () => window.removeEventListener("click", listener, true);
  }, [minGapMs]);

  return (
    // No box of its own, so it changes nothing about the layout.
    <div
      className="contents"
      onClickCapture={minGapMs === 0 ? handleClickCapture : undefined}
    >
      {children}
    </div>
  );
}
