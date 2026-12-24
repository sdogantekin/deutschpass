import type { RefObject } from "react";
import { flushSync } from "react-dom";

/**
 * Changes the page, then moves focus to the new content and scrolls to it (D17),
 * or with "top" to the top of the page.
 */
export function changeAndFocus(
  change: () => void,
  target: RefObject<HTMLElement | null>,
  block: "start" | "nearest" | "top" = "start",
): void {
  // The new content must be on the page before it can get focus.
  flushSync(change);
  target.current?.focus({ preventScroll: true });
  if (block === "top") window.scrollTo(0, 0);
  else target.current?.scrollIntoView({ block });
}
