const GAP_MS = 400; // as on the site, see double-click-guard.tsx there

let lastTap = -Infinity;

/**
 * For every tap that changes the screen under the finger. Does nothing right after
 * another such tap, also on a different button, so that a double tap on "Next" does not
 * answer the next question, and one on a link opens its screen only once.
 */
export function firstTap(action: () => void): void {
  const now = performance.now();
  if (now - lastTap < GAP_MS) return;
  lastTap = now;
  action();
}
