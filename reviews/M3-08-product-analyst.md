# M3-08 product analyst review (round 1)

Verdict: `APPROVE`

Scope: the events of the new entry points to the mini lessons (uncommitted). There is no new event, property, or value, and no code change is needed.

| Element | Events | Checked by |
|---------|--------|------------|
| Row "Mini dersler" on the home page | 1 `module_selected` with `section`, `b1` | repo test |
| Main button on the home page, leading to a mini lesson | 1 `module_selected` with `continue`, `b1`; `tip_opened` follows on the page | repo test for the first, code for the second |
| Main button, leading to cards, questions, or an exam | as before | repo test |
| Box on the page Deutsch B1 | nothing when shown (repo test) or tapped; `tip_opened` follows on the page | code |
| Way back to the lesson before it opens (`leaveTipExercises`) | none | code |

Personal data: none. The number of lessons done and the chosen lesson are not in `module_selected`.

## Decision: `continue` with `b1` for cards and lessons

Good enough, no new value. The next event shows which one it was: `flashcard_session_started` or `tip_opened`. It stays unknown only in rare cases, for example if the lesson was already opened in this visit. The app chooses by fixed rules, so no decision depends on the difference. Exams and practice questions already share `citizenship_test` in the same way.

One rule in the plan needed a correction: the comparison of mixed and single decks leaves out visits that began with this button. It now does that only if the button led to cards.

## Plan status

- The metrics for the exercises and the text of "M3 event details" are no longer marked as planned.
- `tip_exercises_started` now counts for the home activation rate and the first question follow rate.
- The plan names "Mini dersler" / "Mini lessons" and `/b1/lessons` (D59). The events keep `tip_`.

## Not covered

The tests of the home page and the page Deutsch B1 pass (107), and so does the type check. I did not run the full test suite, ESLint, or `build`, and I did not test in a real browser.
