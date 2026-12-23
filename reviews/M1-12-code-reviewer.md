# M1-12 code review

Verdict: `APPROVE` (round 1)

No blocking findings, two suggestions. All acceptance criteria are met.

## Checked

Run in my own copy of the frozen version.

- **Gates:** `lint`, `test` (476 tests), `validate:content` and `build` exit 0.
- **My own breaks:** 34 changes, one at a time. The tests caught 32. The other two are finding 2.
- **Shuffle:** a correct Fisher-Yates. In 200,000 runs with `Math.random` and 10 items, each item was about equally often in each place (chi-square 98 with 81 degrees of freedom, within normal chance).
- **Deadline and clock:** at exactly 60 minutes nothing is left, answers are ignored, and the duration is 3600. 1 ms earlier, answers count and the duration is 3599. A clock that is set back gives at most 60 minutes and a duration of 0, never a negative value.
- **Submit twice, from two tabs, or with an old `startedAt`:** only the first call returns an attempt. The others return `null` and write nothing.
- **Input:** no action modifies its input. The tests freeze it, and they caught both changes that broke this.
- **No change, same object:** true wherever nothing changes. Bookmark, flag and practice answers always change something.
- **Tests:** they check stored progress and return values, not the implementation. The exam test uses the real catalog for all 16 states.
- **Beyond the decisions:** nothing. The position check in `actions.ts` protects the stored exam and is justified.

## Broken exam before the deadline

In line with D22. D22 names only the expired case, but it also says that a broken exam never gives an attempt. Before the deadline, the exam page offers to discard such an exam instead of submitting it, so this path is not reached in normal use.

One condition for the callers in M1-13 and M1-16: pass the catalog only when it is `ready`. I confirmed that `submitExam([], startedAt)` removes a good exam, because every question then seems to be missing. D22 already asks the expiry check to wait for the catalog.

## Findings

### 1. `suggestion`: `discardExam` can remove a different exam than the one the user confirmed

- **Where:** `src/citizenship/actions.ts`, `discardExam`.
- **Scenario:** tab B shows the confirmation for exam 1. In tab A the user submits exam 1 and starts exam 2. The user then confirms in tab B, and exam 2 is removed with its answers. I reproduced the action part: `discardExam` removes whatever exam is running. `submitExam` is protected against this by `startedAt`.
- **Why not blocking:** it follows the signature in D23 and D27, and it needs two tabs and an open dialog.
- **Fix:** `discardExam(startedAt: number)`, with the same check as in `submitExam`, and a line in D27. This is cheapest now, before M1-16 uses it. Otherwise, M1-16 has to close the dialog when `exam.startedAt` changes.

### 2. `suggestion`: two mistakes in `startExam` would not be noticed

- **Where:** `tests/citizenship/actions.test.ts`, "an exam starts now, in the given state".
- **Constant randomness:** with `() => 0.5` instead of `Math.random`, all tests pass, but every user would get the same exam each time. Test: start and discard an exam twice, and expect different `questionIds`.
- **Wrong state:** with `progress.state ?? state` instead of `state`, all tests pass, because the saved state is empty in this test. Test: save the state `by`, start with `be`, and expect `be`.
