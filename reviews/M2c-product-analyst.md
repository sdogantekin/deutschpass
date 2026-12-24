# M2c product analyst review

## M2c-02 (round 1)

Verdict: `APPROVE`

Scope: the events of the uncommitted code of M2c-02. They match "M1 event details" in `docs/tracking-plan.md`. No code change is needed.

| Check | Result | Checked by |
|-------|--------|------------|
| `translation` in `question_answered` | `tr`, `en`, or `hidden`, from the same value that the question uses for its display | code; repo tests for `en` and `hidden` |
| Hiding or showing the translation after the answer | the sent event does not change, and nothing else is sent | repo test |
| Saved mode of the other language | the event has the language on the screen | repo test |
| `content_language_mode_changed` | gone from `events.ts` and from the code, together with the choice | code, type check |
| Hide or show button | saves the choice, sends nothing | code, repo test |
| Practice started at once from the citizenship test page | no event at the start, also if only wrong questions are left | repo test |
| "Soruları kendin seç" / "Choose the questions" during a running practice | ends it without an event | code |
| Personal data | none | code |

### Findings

1. `suggestion` (tests, not blocking): the test for "Choose the questions" checks the page and the saved results, not the events. Add a check that it sends nothing. Also add one for `translation: "tr"`.
2. `note` (not about events): 1 of 5 runs of the full test suite had one failed test. The output did not show which one, and it did not come back. It may be a flaky test, or a file may have changed during the run. Look at it if it happens again.

### Not covered

The type check, ESLint on `src`, and the last 4 runs of the full test suite (1210 tests) pass. I did not run `validate:content` or `build`, and I did not test in a real browser.

### Plan status

`translation` is `implemented`, and `content_language_mode_changed` is `retired`. `source` in `question_answered` and `module_selected` stays `planned` for M2c-03.
