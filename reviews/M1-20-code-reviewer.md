# M1-20 code review, round 1

**Verdict: `APPROVE`**

No blocking findings. The task meets its acceptance criteria. There are four suggestions. The first is the most useful, because the journey says it checks this rule but does not.

This review covers the frozen copy. The fix for QA bug 2 was already in the real project and is not part of it.

## Suggestions

1. **suggestion**, `tests/journeys/citizenship-test.test.tsx:217-231`: the journey cannot tell whether a wrong answer resets the row of correct answers.
   - Scenario: I removed the reset (`streak: 0`) in `src/citizenship/results.ts`, and all 5 journeys still passed. be-003 is answered wrong, right, wrong, so it is on the list with and without the reset. Eight other tests catch the break, so the rule itself is safe.
   - Fix: one more session in which be-003 is answered correctly. It must then still be on the list. In my copy, this passes with the right code and fails with the break.

2. **suggestion**, `tests/setup.ts:6-7`: the longer limits hide late reactions, and failing runs take longer.
   - Scenario: I made the first check for an expired exam 3 seconds late. With the old limits 6 tests failed, with the new ones only 1 ("submitted within a second" in `test-exam.test.tsx`).
   - The limits are still reasonable: six suites at once took 49 seconds each instead of 5, and all passed.
   - Fix: keep the limits, but where speed is the point, check it directly. For an exam that expired while the app was closed, pass `{ timeout: 1000 }` to that `waitFor`, or use a clock that stands still.

3. **suggestion**, `tests/journeys/citizenship-test.test.tsx:330`: the test with two tabs also passes if the tabs never hear about each other.
   - Scenario: I removed the `storage` listener in `src/progress/index.ts`, and the journey passed, because every write reads storage again first. Seven other tests catch it.
   - Fix: after a `tellOtherTabs()`, expect something on screen in the other tab, for example that `/test` there shows the new number of answers. Otherwise, say in the comment that only the writes are tested.

4. **suggestion**, `tests/journeys/citizenship-test.test.tsx`: no journey finishes a second exam.
   - Scenario: I made `submitExam` drop all earlier attempts. The journeys passed, and only one test in the whole suite failed.
   - Fix: start the journey with full storage, or the one with two tabs, with one earlier attempt, and expect 2 in the history.

## Your questions

- **Readable:** yes. The helpers are short, and each part says what the user does.
- **Independent numbers:** yes. `expectedNumbers` works from the list of given answers and uses no app code for its rules. The most important results are also written out, such as "20 of 33 correct".
- **Failing by chance:** not found. The random numbers have a fixed seed and the clock stands still. The journeys also passed with 30 other seeds and in 3 time zones.
- **Requirements 4.4:** covered, except offline use, which belongs to M4. The gap is named in the report.
- **Coverage table:** the entries I checked are true: 300 seeded exams for each of the 16 states with the real catalog, the pass threshold, practice filters, two tabs, and content validation. The entry for 2 correct answers in a row is only partly true for the journeys (finding 1).
- **Bug 1, `exam_completed` again with full storage:** reproduced on 3 of 3 page loads. Low is right, because it needs full storage and an unfinished exam, and only affects analytics. Accept it in `docs/tracking-plan.md` or fix it later.
- **Bug 2, link to an empty list:** low is right, because the review page explains the empty list.
- **Note 3, impossible values in attempts:** right to leave until import is built in M4.
- **`practice-summary.tsx`:** fine. The same layout as the exam results, and the content is unchanged. I did not look at it in a browser.

## Checked

In a separate copy: lint, 629 tests, `validate:content`, and build pass. All 15 of my own breaks were caught by the whole suite. The journeys alone caught 10 of them.

# Round 1b: fix of QA bug 2

**Verdict: `APPROVE`**

- **`results.tsx`:** the link now depends on the same list as the review page (`selectPractice`), so it no longer leads to an empty list. After an exam without mistakes, the link can still appear for older wrong answers. That is fine, because the list is then not empty.
- **Tests:** they cover a wrong answer, one that was repeated correctly, and one of another state. With the old condition, two of them fail.
- **`practice-summary.tsx` and texts:** fine. "Go to the review page" matches in both languages, and it stays true when the lists are empty.
- **D27:** the new sentence matches what I reproduced. **suggestion**, `docs/tracking-plan.md`: add the same exception there, because it still says that `exam_completed` is sent once per attempt, and D27 names it as the place for the exact rules.

Checked in a separate copy: lint of `src` and `tests/routes`, the type check, and 626 tests without `tests/journeys/`, which was being changed. Not checked: the build and a browser.
