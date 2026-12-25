export type Occasion = `goal ${string}` | `lesson ${string}` | `exam ${number}`;

// In memory. Another occasion replaces it, so an old one never shows up later.
let waiting: Occasion | null = null;

/** Call it when it happens. The page with the result shows it. */
export function celebrate(occasion: Occasion): void {
  waiting = occasion;
}

export function isWaiting(occasion: Occasion): boolean {
  return waiting === occasion;
}

/** Call it once the occasion is on screen, so that it does not show up again. */
export function endCelebration(occasion: Occasion): void {
  if (waiting === occasion) waiting = null;
}
