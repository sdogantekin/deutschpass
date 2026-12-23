import type { RefObject } from "react";
import { flushSync } from "react-dom";

/** Changes the page, then moves focus to the new content and scrolls to it (D17). */
export function changeAndFocus(
  change: () => void,
  target: RefObject<HTMLElement | null>,
  block: "start" | "nearest" = "start",
): void {
  // The new content must be on the page before it can get focus.
  flushSync(change);
  target.current?.focus({ preventScroll: true });
  target.current?.scrollIntoView({ block });
}
