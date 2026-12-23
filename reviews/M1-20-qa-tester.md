# M1-20 QA report

Verdict: `APPROVE`. Written by `qa-tester`, saved here by the orchestrator (shortened).

No blocking bugs. The suite went from 622 to 629 tests and takes about 0.5 s longer. All four gates pass.

## Coverage

"Journeys" is `tests/journeys/citizenship-test.test.tsx`: 5 tests through the real routes with the real catalog.

| Rule or criterion | Covered by |
|---|---|
| 33 questions, 30 + 3, no duplicates, 16 states, real catalog | `citizenship/exam.test.ts` (300 seeded exams per state) |
| Pass threshold 17, scoring | `exam.test.ts`, `routes/test-results.test.tsx` |
| Timer, reload, sleep, expired time | `exam.test.ts`, `actions.test.ts`, `routes/test-exam.test.tsx`, journeys (new) |
| Unanswered questions | `exam`, `attempt`, `actions`, `test-results` tests, journeys (new) |
| Practice filters | `practice.test.ts`, `routes/test-practice.test.tsx`, journeys (new: counts agree across pages) |
| 2 correct answers in a row | `results.test.ts`, `routes/test-review.test.tsx`, journeys (new) |
| Storage versioning, migration, damaged data | `progress/progress.test.ts`, `progress/index.test.tsx` |
| Two tabs, blocked or full storage | `progress/index.test.tsx`, `test-exam.test.tsx`, journeys (new) |
| Content validation | `validate-questions.test.ts` (2 new tests), `validate-content.test.ts` |
| 4.4: 460 questions load, state switch is immediate | `validate:content`, `exam.test.ts`, `routes/test.test.tsx`, journeys (new) |
| 4.4: works offline | Gap: the PWA belongs to M4 |
| Export and import | Gap: nothing exists yet (M4) |
| SRS | M2 |

`tests/setup.ts` has longer time limits, because tests hit the defaults when 5 suites ran at once.

Proof: 19 of 19 deliberate breaks in copies were caught by the new tests.

## Bugs

1. Low: `exam_completed` is sent again on every page load when storage is full (`src/routes/test-layout.tsx:49`). The saved exam cannot be removed, so each load submits it again.
2. Low: "Repeat your wrong answers" on the results page can lead to an empty list (`src/components/results.tsx:49`), for example after a state change. The link depends on the old attempt, not on the current list.
3. Note for M4, before import is built: `isAttempt` (`src/progress/progress.ts:179`) accepts impossible values, such as a score of 99 or a duration of -5.

## Cannot be tested here

Real browsers, phones, and screen readers; layout; real dialogs; real separate tabs and storage limits; two tabs writing at the same moment; a real migration (version 1 has no steps yet).
