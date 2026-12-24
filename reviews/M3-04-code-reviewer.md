# M3-04: code review of the exercises, the result, and the saved progress, round 1

Verdict: `APPROVE`, one suggestion.

Reviewed: the uncommitted changes on `m3-b1-tips` on top of 7cc9883.

## Finding

1. **suggestion**, tests: 9 of 22 deliberate breaks were not noticed. The code is right in all these places, but these six should have a test:
   - **Second answer or second "Next"** for the same exercise: the checks in `src/b1/tip-session.ts:48` and `:56`, and `isNew` in `src/routes/b1-tip.tsx`, which keeps `tip_completed` from being sent twice. A small test file for `tip-session.ts` would cover the first two.
   - **A slug that no longer exists** in "1 / 2 done" on the list. `b1-tips.tsx` counts correctly over `FACTS.tips` (D57), but the test with the slug "gone" only looks at the result page.
   - **The same part twice** in a `build` ("sie ... sie"): placing one must leave the other.
   - **The 0.4 second lock starts again** with every new screen (`[screen]` in `NewScreenGuard`). The test passes also if it starts only once.
   - The others are small: the second click of a double click in the same guard, `isDone={null}` before the progress is known, and the key of the exercise.

## Saved data

- **Migration 3 to 4, real:** I opened version 3 data in the build before this task, then in the new build, and finished a tip. Everything else is exactly the same, `tips` has the day, and there is no backup, because nothing was damaged.
- **Broken data:** 40,000 random changes of saved data of versions 1 to 4. It never throws, only the broken field falls back, and every other field stays.
- **Older open tab:** the build before this task shows the notice on data of version 4 and writes nothing.
- **Storage unavailable:** a round works to the end, in memory.
- **First day:** a repeated round keeps it. The tip is saved at the fifth answer, also with wrong answers.
- **Unknown slug:** stays in the data and is not counted.
- **`isReturning`:** true with one tip done. The home page then shows the view for returning users without errors.

## The rest

- **Checking answers:** every order in `right` counts, and equal parts can be swapped, because the texts are compared. The user's own right order is shown first, the others below it.
- **The round:** stays on a language switch and with the arrow back. It ends when another tip opens, when the user goes back after the result, and on a reload.
- **Events:** no `track()` in an update function. `wrong` has the right ids in the order of the tip, also for the last answer. Both events match the tracking plan and carry nothing else.
- **Double taps and the lock:** the lock starts only with a new screen, so quick placing works: 5 parts placed with taps 0.12 seconds apart in Chromium, all counted. Keyboard clicks are never locked.
- **Leaks, dead code, hard-coded text:** none found. No timers and no listeners are left behind. TR and EN have the same keys, no em dashes.

## Checked

In a copy outside the repository: lint, `validate:content`, build, and 1609 tests pass. A whole round of `satzbau` in the real build in Chromium, without console errors. The wording in `content/` was not part of this review.

# Round 2

Verdict: `APPROVE`, 2 suggestions.

- **The bar after the last word** works: in Chromium at 320 to 390 px wide, "Check" never came up under the finger, and a second tap at the same place never checked the sentence. There is nothing to clean up: no listener, no timer. The raised place is calculated again with every word.
- **The rest:** the sign only on the user's own word, the neutral bar, the new main button after few right answers, and the new texts are right, in TR and EN. The other uses of `ProgressBar` are unchanged.
- **Tests:** the main gaps from round 1 are closed.

1. **suggestion**, `src/components/exercise-build.tsx:81` and `src/components/exercise-bar.tsx`: there is a much simpler way, and it also avoids a small flaw. The raised bar can cover the sentence: at 320 x 568, "Satzbau" 5, with a word from the first row as the last one, it lies over the last row of the sentence until the user scrolls. The problem is only a tap that comes too early, as with `NewScreenGuard`. So leave the bar at the bottom and ignore an early tap on "Check":

   ```tsx
   const placedAt = useRef(0); // in place(): placedAt.current = event.timeStamp
   // in the click handler of "Check":
   if (event.detail > 0 && event.timeStamp - placedAt.current < 400) return;
   ```

   Then `barBottom`, `BAR_HEIGHT`, the measuring, and the `bottom` prop can go. `isSticky` stays.
2. **suggestion**, `tests/routes/b1-tip-exercises.test.tsx`: the new check "The lock starts again with every new screen" still passes if the lock starts only once, because the whole test takes less than 0.4 seconds. It needs a click time more than 0.4 seconds after the page opened.

Checked in a copy outside the repository: lint, `validate:content`, build, and 1616 tests pass.
