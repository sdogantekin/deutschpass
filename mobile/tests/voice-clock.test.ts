import { createVoiceClock } from "../src/voice-clock";

// Every 15th word of "durchsage-am-bahnhof", read by de-de-x-nfh-local: [character, ms].
const WORDS = [
  [0, 138],
  [90, 5919],
  [168, 10221],
  [249, 15725],
  [313, 20369],
];
const CHARS = 443;
const REAL = 28668;

/** Each quarter of a second, with words as "pace" times as slow as measured. */
function run(expected: number, pace: number, hasWords = true) {
  const clock = createVoiceClock(CHARS, expected, 1000);
  const words = [...WORDS];
  const times = [];
  for (let passed = 0; passed < REAL * pace; passed += 250) {
    while (hasWords && words.length && words[0][1] * pace <= passed) {
      const [index, ms] = words.shift()!;
      clock.word(index, 1000 + ms * pace);
    }
    times.push(clock.at(1000 + passed));
  }
  return times;
}

const partOf = ({ passed, length }: { passed: number; length: number }) => passed / length;

describe.each([0.6, 1, 1.18, 1.6])("a voice that is %f times as slow", (pace) => {
  test.each([true, false])("never goes back, and is full only at the end (words: %s)", (has) => {
    const parts = run(CHARS * 65, pace, has).map(partOf);
    parts.forEach((part, index) => {
      expect(part).toBeLessThan(1);
      expect(part).toBeGreaterThanOrEqual((parts[index - 1] ?? 0) - 1e-9);
    });
  });

  test("the length comes close to the real one", () => {
    const { length } = run(CHARS * 65, pace).at(-1)!;
    expect(Math.abs(length / (REAL * pace) - 1)).toBeLessThan(0.07);
  });
});

test("the length does not flicker", () => {
  const shown = run(CHARS * 65, 1).map(({ length }) => Math.round(length / 1000));
  const changes = shown.filter((length, index) => index > 0 && length !== shown[index - 1]);
  expect(changes.length).toBeLessThanOrEqual(3);
});

test("the time passed is the real one", () => {
  expect(run(20000, 1)[40].passed).toBe(10000);
});
