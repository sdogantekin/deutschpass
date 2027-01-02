import type { Rating } from "../../src/b1/card";

// What a drag of a flashcard means. Worklets, because the card follows the finger without React.

const LIMIT = 1 / 3; // of the width of the screen
const FLICK_SPEED = 700; // points in a second
const FLICK_WAY = 24; // less is a finger that slipped
const RESISTANCE = 0.15;
const MAX_RESISTED = 14;

/** Far enough to count when the finger leaves. */
export const limitOf = (width: number) => {
  "worklet";
  return width * LIMIT;
};

/** Right is "I knew it", left is "I did not". */
export const sideOf = (rating: Rating) => {
  "worklet";
  return rating === "good" ? 1 : -1;
};

/** What counts when the finger leaves. A flick back takes a far drag back. Null: nothing. */
export function ratingOf(x: number, speed: number, width: number): Rating | null {
  "worklet";
  const isFlick = Math.abs(speed) >= FLICK_SPEED;
  if (isFlick && Math.sign(speed) !== Math.sign(x)) return null;
  if (Math.abs(x) < (isFlick ? FLICK_WAY : limitOf(width))) return null;
  return x > 0 ? "good" : "again";
}

/** How far a card moves that cannot be rated yet. */
export function resisted(way: number): number {
  "worklet";
  return Math.max(-MAX_RESISTED, Math.min(MAX_RESISTED, way * RESISTANCE));
}
