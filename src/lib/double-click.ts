import type { MouseEvent } from "react";

// The second click of a double click can land on a control that has just
// appeared under the pointer. Keyboard clicks have `detail` 0.

/** For buttons: false for the second click. */
export function isFirstClick(event: Pick<MouseEvent, "detail">): boolean {
  return event.detail < 2;
}

/** For links: false if the click opens another tab or window, so this page stays. */
export function opensHere(
  event: Pick<MouseEvent, "metaKey" | "ctrlKey" | "shiftKey" | "altKey">,
): boolean {
  return !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
}

/** For onClickCapture on links and labels, which act without a click handler. */
export function ignoreSecondClick(event: MouseEvent): void {
  if (isFirstClick(event)) return;
  event.preventDefault();
  event.stopPropagation();
}
