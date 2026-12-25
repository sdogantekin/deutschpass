# M3c-01 product analyst review (round 1)

Verdict: `APPROVE`

Scope: the events after D62, 10 new words a day for everybody (uncommitted on `m3c-quick-fixes`). There is no new event, property, or value, and no code change is needed.

| Point | Result | Checked by |
|-------|--------|------------|
| `new_count` | 0 to 10: up to the goal, or up to 10 more after it | code, repo tests for 10 and for smaller numbers |
| `beyond_goal` | `false` up to the goal, `true` for "10 more". Compared with the fixed 10 | repo tests, deck and mixed |
| Saved goal of 5, 20, or 30 from an older version | changes nothing, so it cannot change the events | repo test for the 10 words shown, code for the events |
| `due_count` | 0 to 40, as before | repo test |
| `flashcard_rated` | same 4 values in the same order, only the names on the buttons are shorter | code, repo tests |
| Box of the word game on Deutsch B1 | nothing when shown or tapped | repo test |
| Personal data | none. The goal was never sent | code |

## Plan

- A session has at most 50 cards, also a mixed one (40 due and 10 new). Before, it was 70.
- The texts about a chosen goal are gone, also the accepted gap for a goal of 5. "Beyond-goal share" now means the same for all visits.
- The names of the rating buttons are no longer looked up in D38.
- The word game has a box on Deutsch B1 instead of a row.

## Not covered

The tests in `tests/routes` and `tests/b1` (623), the journey of the daily goal (9), and the type check pass. I did not run the other journeys, the full test suite, ESLint, or `build`, and I did not test in a real browser.
