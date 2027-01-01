/** In ms. Of a voice, "length" is an estimate until the end; of a recording it would be known. */
export type PlayTime = { passed: number; length: number };

const MIN_CHANGE = 1000; // a smaller correction would only make the numbers restless
const MAX_PART = 0.99; // full only at the end

/**
 * Where a voice is in a text that nobody has timed. "expected": the length by the text alone. It
 * is corrected with each word that the phone reports, and the part that is done never gets less.
 */
export function createVoiceClock(chars: number, expected: number, start: number) {
  let length = expected;
  let corrected = expected;
  let part = 0;

  return {
    /** The phone begins with the word at "index". */
    word(index: number, now: number): void {
      const passed = now - start;
      // The estimate counts like a fourth of the text, so that the first words change little.
      const pace = (expected / 4 + passed) / (chars / 4 + index);
      corrected = passed + Math.max(chars - index, 0) * pace;
    },
    at(now: number): PlayTime {
      const passed = now - start;
      if (Math.abs(corrected - length) >= MIN_CHANGE) length = corrected;
      length = Math.max(length, passed / MAX_PART);
      if (part > 0) length = Math.min(length, passed / part);
      part = passed / length;
      return { passed, length };
    },
  };
}
