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

## M2c-03 (round 1)

Verdict: `APPROVE`

Scope: the events of the uncommitted code of M2c-03. They match `docs/tracking-plan.md`. No code change is needed.

| Check | Result | Checked by |
|-------|--------|------------|
| `module_selected` with `section` | both rows, for new and returning users; once on a double click | repo test |
| `module_selected` with `continue` | once per tap in every case of the box; `b1` for cards, `citizenship_test` for an exam or questions | repo test |
| `module_selected` with `first_question` | only from "Continue practicing" after the answer | repo test |
| `question_answered` with `home` | once, with the right `translation`; not on a double tap, language switch, or reload | repo test |
| `question_answered` with `practice` | every answer in a practice session | code, repo test |
| `flashcard_session_started` after "Continue" | once, after `module_selected`, when `/b1/mixed` is ready | repo test |
| The same with a running mixed session, no card left, a reload, another page opened first, or a click for a new tab | no start event | repo test |
| BAMF link, page load, prerendering | none | code, repo test |
| Personal data | none. New or returning is not sent | code |

### Accepted

If the page is slow and the user taps the main button twice, one after the other, `module_selected` is sent twice, but the session starts only once. The plan counts taps, and the metrics count visits, so no number changes.

### Not covered

As asked, I did not run the full test suite. The tests of the home page, practice, and `track()` pass (89 tests), and so does the type check. I did not run ESLint or `build`, and I did not test in a real browser.

### Plan status

All M2c events and properties are now `implemented`, and the changed metrics are in use as defined.

## M2d

### M2d-01 (round 1)

Verdict: `APPROVE`

Scope: the events of the new home page (D51), uncommitted. There is no new event or property, and no code change is needed.

- **Headings and rows:** the heading of each box and the rows for practice, mistakes, exam simulation, and flashcards each send one `module_selected` with `section` and the right `module` (repo test for all six links).
- **New users:** each section box is one link and sends one event, also on a double click (repo test).
- **Tips:** not a link, so nothing is sent.
- **Main button and first question:** still send `continue` and `first_question` as before.

Two limits are now in the plan:
- The event does not say which row was chosen. The next event often shows it. No decision depends on it yet.
- For returning users, the citizenship test has up to four links and Deutsch B1 has two. So the number of `section` events does not show which section is more popular.

Visits that go directly to the exam simulation do not count in the home activation rate. The plan now asks to report them next to it.

Checks: the home page tests (68) and the type check pass. As asked, I did not run the full test suite, and I did not test in a real browser.

## M2e

### M2e-01 (round 1)

Verdict: `APPROVE`

Scope: the events of the new first visit (D52), uncommitted. There is no new event or property, and no code change is needed.

- **After the answer:** each of the two links sends one `module_selected` with `first_question` and the chosen `module` (repo test for both).
- **Nothing starts by itself:** neither link leaves a start request behind, so practice and cards send nothing (repo test).
- **The first answer:** `question_answered` with `home` is unchanged.
- **Section boxes and the path "Home > Citizenship test":** the boxes still send `section`, and the path sends nothing.

The "First question follow rate" keeps its definition. The section page is now a step in between, so the plan asks to report that step too, split by section.

Checks: the home page tests (77) and the type check pass. As asked, I did not run the full test suite, and I did not test in a real browser.

## M2f

### M2f-02 (round 1)

Verdict: `APPROVE`

Scope: the event of the first question on the home page, which is only a try now (D53), uncommitted. There is no new event or property, and no code change is needed.

- **Nothing is saved:** the answer writes nothing to the progress (repo test).
- **The event:** `question_answered` with `home` is still sent once per answer, also on a double tap, with the same properties (repo test).
- **Again later:** after a language switch, after leaving the page, or on the next visit, the question is open again. A new answer sends a new event, which is correct.

The "First question follow rate" keeps its definition, because it counts visits. The plan now says that the number of home answers is not a number of new users, and that `gen-006` can appear as new in practice.

Checks: the home page tests (79) pass. As asked, I did not run the full test suite, and I did not test in a real browser.
