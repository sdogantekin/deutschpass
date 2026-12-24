# M3-03 and M3-04 product analyst review (round 1)

Verdict: `APPROVE`

Scope: the four events of the tips, in M3-03 (7cc9883) and M3-04 (uncommitted). They match "M3 event details" in `docs/tracking-plan.md`. No code change is needed.

| Situation | Events | Checked by |
|-----------|--------|------------|
| Tip opened, then language switch, another tip, and back | 1 `tip_opened` per tip | repo test |
| Reload | `tip_opened` again, a new visit | repo test |
| Double effects of React StrictMode | 1, because the set is outside the component and is filled before `track()` | code |
| List of tips, unknown slug, prerendering | none | repo test |
| Phrase copied | 1 `phrase_copied`, after the browser has confirmed it | repo test |
| Copying fails | none | repo test |
| Second click of a double click on the copy button | none | code |
| New round with the button or "Try again" | 1 `tip_exercises_started` | repo test |
| Back to the tip and on with the open round, or language switch | none | repo test |
| Answers 1 to 4, "Next", and the result | none | repo test |
| Last answer, right or wrong, also in a repeated round | 1 `tip_completed` | repo test |
| Second tap on an answer | none, `answerTipExercise` returns `false` | code |
| Back to the tip after the last answer, before the result, and on again | none, the exercise already has its answer | code |
| Progress cannot be saved | events are sent as usual | code |

- **Properties:** the types are the same as in the plan. `wrong` has the ids from the content file, in the order of the tip, and is empty if all answers are right. It includes the last answer.
- **Personal data:** none. The chosen answers, the phrase, the day, and the tips done are not sent.
- **No `track()` in an update function:** all calls are in handlers or in the one effect, after the change of the state.
- **Off:** `track()` is unchanged and returns at once unless `VITE_ANALYTICS_ENABLED` is exactly `true`.

## Findings

1. `suggestion` (tests, not blocking): the tests send `wrong` with none or all of the ids. Add a round with some right and some wrong answers. In the test without storage, also check that `tip_completed` is sent. Add one for the way back to the tip after the last answer, before the result: no second `tip_completed`.

## Not covered

The tests that use these events and `tests/analytics` pass (34), and so does the type check. I did not run the full test suite, ESLint, `validate:content`, or `build`, and I did not test in a real browser.

## Plan status

The four events are now `implemented`. The metrics and the text of "M3 event details" still say "planned", because only the status column was open for this review. The change of `module_selected` for the tips row stays planned for M3-08.
