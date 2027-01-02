# M5-07c code review

Commit: `09b37ca`. Verdict: **APPROVE**. No blocking finding.

Run: all tests in `mobile/` (424 pass), tsc, ESLint. Not run: bundle, site gates. Nothing tried or measured on a phone; what is said about speed comes from reading the code.

## The "0" in the exam result

Better leave the place empty than show "0 of 33 correct". Beside "Passed" or "Not passed" it is a wrong statement, for up to 1 second if the end of the transition is not reported. Starting at once would be no better, because most of the counting would be over before the screen stands still.

Proposal (suggestion, not blocking): keep the text in its place with `opacity: 0` until counting starts, and make `MAX_OPENING_MS` about 500. Screen readers get the true value in any case.

## Suggestions

1. `progress-bar.tsx:37`, `streak.tsx:54`: the movements change `width` and `height`, so each frame calculates the layout again. During cards this happens together with the flight of the card. A full-width bar that moves with `translateX` inside the bar (which already cuts off what is outside) is cheaper on older Android phones. Worth it only if a phone stutters.
2. `progress-bar.tsx:28`, `slide-in.tsx:16`: every bar and question also starts a movement from its value to the same value when it appears. Skipping it saves work on screens with many bars.
3. An exam that ends by time and is passed does not vibrate, and a test fixes that. Reasonable, because nobody touches the phone then. But the brief says "success for a passed exam", so write the exception in `TASKS.md`.

## Checked, no finding

- **Right and wrong** feel different on both systems. On Android before 11 the package throws for the new types, so the fallback really runs.
- **Exam:** one tick for every choice, none for the same choice again, nothing about right or wrong.
- **Once per event:** answers go through `firstTap`, the last letter of the game too. The streak moment comes once a day and is kept only in memory.
- **Slides:** each question has its own key, so the old answer is gone at once. The movement is only sideways, so scrolling to the heading stays right. With a screen reader nothing slides.
- **Counting:** the true value is the name from the start. Leaving stops the count and sets the true value, also on coming back.
- **Cleanup:** frames, the timeout, and the `transitionEnd` listeners all end when the user leaves the screen.
- **Re-renders:** counting draws only the number itself, at most about 30 times in half a second. Slides, bars, and chart move without React.
- **Reduced motion:** everything stands at its end at once, and the vibration stays.
- **Rules and saved progress:** no file in `src/` or `content/` changed, and no new package.
