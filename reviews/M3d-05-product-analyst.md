# M3d-05 product analyst review (round 1)

Verdict: `APPROVE`

Scope: the `flashcard_*` events with two ratings (D64, uncommitted). They match `docs/tracking-plan.md`, and no code change is needed.

| Point | Result | Checked by |
|-------|--------|------------|
| `flashcard_rated` | `again` for "No", `good` for "Yes". The type allows no other value | repo tests, type check |
| Keys | 1 and 2 rate, 3 and 4 do nothing | repo test |
| Repeat after "No" | no `flashcard_rated`, whatever the user chooses | repo test |
| `flashcard_session_completed` | once, when the last card gets "Yes", also in a repeat | repo test |
| `next_step` = `practice` | only if a word got "No" at its first rating in the session | code, repo tests |
| Practice round | only `flashcard_practice_started` | code, repo tests |
| Personal data | none | code |

## Not covered

The tests in `tests/routes` and `tests/b1` (607) and the type check pass. I did not run the journeys, the full test suite, ESLint, or `build`, and I did not test in a real browser.
