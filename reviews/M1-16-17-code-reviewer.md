# M1-16 and M1-17 code review, round 1

**Verdict: `APPROVE`**

No blocking findings. Both tasks meet their acceptance criteria. There are three suggestions.

## Suggestions

1. **suggestion**, `tests/routes/test-exam.test.tsx`, `tests/routes/test-results.test.tsx`: five deliberate breaks were not caught. The code is right today, but these rules can be lost without notice.
   - `src/routes/test-layout.tsx:45`, one long timeout instead of a check every second, and `:53`, no check when the tab becomes visible. The exam would then end late after sleep. Test: `vi.setSystemTime` past the end, then either advance only 1 second or send only `visibilitychange`, and expect one attempt.
   - `src/components/exam.tsx:63`, redirect whenever any attempt exists. Cancelling a second exam would then open the results of the first one. Test: the cancel test with an earlier attempt in storage.
   - `src/components/exam.tsx:64`, without `replace`. The back button would then lead to the exam page. Test: go back after the end and expect the page before the exam.
   - `src/components/results.tsx:65` and `:71`, always German only. Test: results with `de_tr` show the Turkish translation.

2. **suggestion**, `src/citizenship/actions.ts:64` and `:79`: `answerExam` and `toggleExamFlag` do not check which exam they change, unlike `submitExam` and `discardExam`.
   - Scenario: another tab ends exam A and starts exam B, and the user clicks an answer here before the `storage` event arrives. The answer goes into exam B at the same position, for a question the user did not see. I reproduced it only in a test without the event. In Chrome, a page restored with the back button was up to date before a click, so the window is very short, and the answer can be changed. That is why it does not block.
   - Fix: pass `startedAt` and ignore the call if it differs, as in `submitExam`. `goToExamQuestion` can do the same.

3. **suggestion**, `src/components/question-view.tsx:210` and `src/components/question-image.tsx:30`: they still use `event.detail < 2`, although `isFirstClick` now exists for this. Use the helper when practice mode gets the same guard.

## Your questions

- **Events and attempts:** double clicks on start, finish, and cancel, a reload, the back button, a language switch (existing test), and time running out with a dialog open gave one start event, at most one end event, and one attempt. Submitting in two tabs at the same instant saved one attempt but sent `exam_completed` twice, which D21 accepts. Expiry in two open tabs was exact in 8 of 8 tries.
- **StrictMode:** the app does not use it. From reading the code, a second effect run gets `null` from `submitExam` and sends nothing.
- **Expiry:** works after a frozen tab, after the app was closed, and on another test page. If the questions fail to load, the exam stays in storage and is submitted on the next visit. I found no path that drops a good exam.
- **Leaks:** no sign of the right answer in the exam markup. The questions file in the browser contains the answers, which is unavoidable without a backend.
- **`shownExam`:** needed and correct. No wrong redirect after cancelling, for a second exam, or for an exam from another tab.
- **Double click guards:** 33 answers with "Next" at about 60 ms per step were all saved, and changing an answer quickly works. 20 double clicks on "Next" and 12 in the navigator caused no accidental answer, flag, or dialog. One side effect: a double click on the flag sets it once instead of setting and removing it, which is fine.
- **Timer:** restarting the effects on every answer is cheap and does not shift the time. No long tasks in 20 quick answers.
- **Results:** the newest attempt with its own questions and positions.

## Checked

In a separate copy: lint, 578 tests, `validate:content`, and build pass. 10 of 16 deliberate breaks were caught. Finding 1 covers five others. The last one, a leak through the `name` of the radio buttons, was contrived and needs no test. The production build ran in headless Chrome at 375 and 1280 px without console errors. No hard-coded UI text and no em dashes.

Not checked: Safari, Firefox, a real phone (including double taps), a real screen reader, real device sleep (only a frozen tab), and full storage during a submit.

# Round 2

**Verdict: `APPROVE`**

All three suggestions from round 1 are done. No new findings.

- **`startedAt` in the exam actions:** late changes from an old exam no longer reach a new one, and a test covers it.
- **`DoubleClickGuard`:** does not swallow normal fast use. In headless Chrome at 375 and 1280 px, 12 of 12 quick practice answers and 33 of 33 quick exam answers were saved. A double click on "Start" stays on question 1 in practice and exam. Double clicks on "Next" caused no accidental answer, bookmark, flag, or dialog. The picture opens and closes with a click or a double click.
- **Running exam note:** appears for a running exam, disappears at 0:00, and is not shown for an expired one. No hydration errors. The timer stops at 0 and is cleared when the note is removed.
- **Dialog focus:** focus goes to the heading, Tab moves to "Continue exam", and Esc returns focus to "Finish exam". Running out of time with the dialog open still leads to the results.
- **D22 and D23:** the amendments match the code.
- **Practice and study mode:** no regression found.

**Checked in a separate copy:** lint, 586 tests, `validate:content`, and build pass. 11 of 11 deliberate breaks were caught, including the five that were missed in round 1. No console errors in the production build.

Not checked: Safari, Firefox, a real phone (including double taps), and a real screen reader.
