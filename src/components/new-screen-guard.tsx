import { useLayoutEffect, useRef, type ReactNode } from "react";
import { isFirstClick } from "../lib/double-click";

const GUARD_MS = 400;

/**
 * The second tap of a double tap can land on something that has just appeared,
 * for example on an option of the next exercise. Phones do not always report it as
 * a second one, so every tap is ignored for a short time. DoubleClickGuard would
 * also stop somebody who places several words quickly.
 */
export function NewScreenGuard({
  screen,
  allowsQuickTaps = false,
  children,
}: {
  screen: string; // changes when something new is on the screen
  // For keys that stay in place: a second click counts if one before it did on the
  // same screen. Some browsers report quick taps on two keys as a double click.
  allowsQuickTaps?: boolean;
  children: ReactNode;
}) {
  const since = useRef(0);
  const lastAccepted = useRef(0);

  useLayoutEffect(() => {
    since.current = new Event("screen").timeStamp; // the same clock as clicks
  }, [screen]);

  return (
    <div
      className="contents"
      onClickCapture={(event) => {
        // Keyboard clicks have `detail` 0.
        const isTooEarly =
          event.detail > 0 && event.timeStamp - since.current < GUARD_MS;
        const isQuickTap = allowsQuickTaps && lastAccepted.current > since.current;
        if (!isTooEarly && (isQuickTap || isFirstClick(event))) {
          lastAccepted.current = event.timeStamp;
          return;
        }
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      {children}
    </div>
  );
}
