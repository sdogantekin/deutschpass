export const GAP_MS = 400; // as on the site, see double-click-guard.tsx there

let lastTap = -Infinity;

/**
 * For every tap that changes the screen under the finger. Does nothing right after
 * another such tap, also on a different button, so that a double tap on "Next" does not
 * answer the next question, and one on a link opens its screen only once.
 */
export function firstTap(action: () => void): void {
  if (isTooSoon()) return;
  lastTap = performance.now();
  action();
}

/**
 * For a choice, which moves nothing under the finger: two different ones right after each
 * other both count, but not one right after a tap that changed the screen.
 */
export function laterTap(action: () => void): void {
  if (!isTooSoon()) action();
}

function isTooSoon(): boolean {
  return performance.now() - lastTap < GAP_MS;
}
