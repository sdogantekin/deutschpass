# M1-16 product analyst review (round 1)

Verdict: `APPROVE`

Scope: analytics only. `exam_started`, `exam_completed`, and `exam_abandoned` match "M1 event details" in `docs/tracking-plan.md`. No code change is needed.

## The table "Exam events: one start, at most one end"

| Situation | Result | Tested by |
|-----------|--------|-----------|
| Start, none running | 1 `exam_started`, also for two clicks in the same moment | repo and temporary test |
| Reload, return, language switch, second tab | 0. A start here while another tab already runs an exam also sends 0 | repo and temporary test |
| Submit and confirm | 1 `exam_completed`, also for two clicks in the same moment | repo and temporary test |
| Time runs out while the app is open | 1 `exam_completed` with 3600, on the exam page and on another test page | repo test |
| Time ran out while the app was closed | 1 `exam_completed` with 3600 on the next test page, 0 on `/about` | repo and temporary test |
| Reload of the results, second submit | 0 | repo and temporary test |
| Cancel and confirm | 1 `exam_abandoned`. Closing the dialog sends 0 | repo and temporary test |
| Page left | 0, and the exam goes on | temporary test |
| Tab closed, user never comes back | 0. No code reacts to closing the page | code read |
| Broken exam, discarded or expired | 0 | repo test |

Also checked:
- Submitting or cancelling an exam that another tab already ended sends nothing (temporary test).
- If the time is over when the user confirms the cancellation, the exam is submitted and only `exam_completed` is sent (repo test). This fits the plan: one end per attempt.
- With blocked storage, start and end are still sent once each (repo test).

## Values, types, and personal data

- **`exam_completed`:** all values come from the saved attempt. `passed` is `false` at 16 and `true` at 17 and 33. `unanswered` is right.
- **Rounding:** `duration_sec` is rounded down. A submit 1 ms before the end gives 3599, so 3600 always means the time ran out.
- **`exam_abandoned`:** `answered_count` and `elapsed_sec` are right, and rounded down in the same way.
- **`exam_started`:** `state` is the state of the new exam, also after a state change during the previous one.
- **Types:** wrong values, missing properties, and extra properties (for example `startedAt`) failed type checking.
- **Personal data:** none. Question ids, answers, and `startedAt` are not sent.

## Link from the results to practice

In line with the plan. The link only opens the practice page and creates no session. `review_session_started` follows when the user picks the filter `wrong` or `bookmarked` and starts.

## Not covered

The type check, ESLint on `src`, and the tests in `tests/routes` and `tests/citizenship` pass in a temporary copy, including my temporary tests, which are not in the repo. I did not run the full test suite or `build`. The tests ran in jsdom, not in a real browser, and other tabs were simulated.

## Findings

None.

## Plan status

All three events are now `implemented`.
