# M5-07b code review

Commit: `ce29d5b`. Verdict: **CHANGES_REQUESTED** (1 blocking finding, a fix of one line)

Run in a copy of the commit: all tests (428 pass), tsc, ESLint for `src` and `app`, and own tests for the cases below. Not run: bundle, site gates. Nothing tried on a phone by me.

## Blocking

### A second swipe right after the first stops the card in the air
`mobile/src/components/moving-card.tsx:195-198`

`onUpdate` and `onEnd` do nothing once the card flies, but `onStart` still calls `cancelAnimation(x)`. The gesture is only switched off when React has drawn again, and its area does not fly away with the card. If a second swipe starts before that, the flight ends with `isFinished = false`, so `onGone` is never called.

Reproduced with two swipes before React draws:

| Case | Result after 2 to 5 seconds |
|---|---|
| Next card waits | the old card stands at x = 290, over the new one, until the user leaves the screen |
| Last card | no report; the buttons do nothing, because the card has already counted |

The rating is saved once in both cases, so no progress is lost. The time for it is short (from the release until React has drawn, longer on a slow phone), but hasty double swipes are normal here, and the last card looks like a frozen app.

Fix: `if (flies.get()) return;` as the first line of `onStart`. Tried in the copy: both cases are right, and the 46 tests for cards still pass. Add a test with two swipes in one `act`.

## Suggestions

1. `flashcard-session.tsx:60`: set `last.current = null` in the cleanup, so that a late `onGone` cannot call `nextCard` again. Harmless today, because `nextCard` ignores a card that is not turned.
2. A double tap on a card turns it and turns it back, so it looks as if nothing happened. Ignoring the second tap while the card turns would avoid this. A matter of taste; the human has approved the feel.
3. `screen-reader.ts:5`: add a `catch`, as in `use-reminders.ts`.

## Checked, no finding

- **Counting once:** `ratedPosition` covers drag, flick, and button in every mix, also with different answers at the same time. A tap never rates.
- **Last card:** saved at release. Leaving during the flight ends the session through the cleanup, and the report comes only after the flight.
- **Threads:** the callback at the end of the flight is a worklet also when a button starts it (seen in the Babel output). An old `onRate` cannot count a second time.
- **Edges:** 32 points on each side stay free, and a gesture taken over by the phone counts nothing. On iOS 26 `fullScreenGestureEnabled: false` really turns off the swipe back from the middle (source of react-native-screens).
- **Reduced motion, screen reader:** the card changes at once, without flight, tilt, or hint, and every gesture has a button.
- **Vibration:** faults are caught and nothing waits for it.
- **Packages:** only the four of D77, plus what they need themselves.
- **Rules and saved progress:** nothing in `src/` changed; `rateCard` and `nextCard` get the same values as before.

---

# Round 2

Commit: `18ac2db`. Verdict: **APPROVE**. Nothing open from this review.

- **Second swipe:** fixed as proposed. The new test does two swipes before React draws, for a waiting card and for the last card.
- **Suggestions:** the cleanup clears `last.current`, the `catch` is there, and the second tap of a double tap no longer turns the card back. `isTurning` cannot stay on: it is set only for a turn to the back, and the end of that turn (or of a later one) clears it.
- **New, the full mark:** it uses the same limit as the rating and is only for the eyes.

Run at the newest commit (`09b37ca`, which contains this one): all 424 tests, tsc, ESLint pass. Nothing tried on a phone by me.
