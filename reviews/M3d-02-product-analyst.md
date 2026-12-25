# M3d-02 product analyst review (round 1)

Verdict: `APPROVE`

Scope: the events of the card screen after D63 (uncommitted on `m3d-cards`). No new event, property, or value, and no code change is needed.

| Point | Result | Checked by |
|-------|--------|------------|
| `flashcard_rated`, `flashcard_session_completed`, `flashcard_practice_started` | as before, once each. The code that sends them did not change | code, repo tests |
| Buttons "No, Hard, Yes, Easy" | still `again`, `hard`, `good`, `easy`, in this order | repo tests |
| Flip and turn | send nothing. The picture of the front takes no taps | code |
| Second tap during the turn (300 ms) | rates nothing, because a tap on another control within 400 ms is ignored | repo tests with 150 ms, without the animation |
| Key 1 to 4 during the turn | rates the card once, as before. The next card is not flipped, so a second key does nothing | code |
| Personal data | none | code |

Plan: no old button texts were left. The sentence about the button names now explains "No" and "Yes" (D63).

## Not covered

The tests in `tests/routes` and `tests/b1` (619) and the type check pass. jsdom has no animations, so no test taps while a card really turns. I did not run the journeys, the full test suite, ESLint, or `build`, and I did not test in a real browser.
