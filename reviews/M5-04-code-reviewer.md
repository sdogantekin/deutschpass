# M5-04, code review, round 1

**Verdict: CHANGES_REQUESTED** (one blocking finding, small fix)

Reviewed: d212bb2 (part A) and the uncommitted files (part B), against D76, D22, and the site. Experiments ran in a copy outside the repository. Nothing was tried on a phone or simulator.

## Must fix (blocking)

1. **`mobile/src/components/confirm-dialog.tsx:69-72`: a double tap can finish or delete the exam without the question being read.** Opening the dialog goes through `firstTap`, but the buttons in it do not check it. In tests with two taps within 400 ms:
   - "Finish exam", then "Finish and see the result": the exam is over and the attempt is saved.
   - "Cancel exam", then "Cancel and delete": the exam is gone. Neither can be undone.
   - "Continue exam", then the answer below it: the answer of the exam changes.
   - "Finish and see the result", then "New exam": the results are left at once.

   The site stops this with `isFirstClick` on both buttons of its dialog. Whether the second tap lands on a button depends on the scroll position and on how early the system accepts taps while the dialog fades in. I could not measure that.

   Fix: `onPress={() => firstTap(() => answer(onBack))}`, and the same for `onConfirm`. Keep `isAnswered`, and leave the back key of Android as it is. With this fix and those of suggestion 1, all my probes pass. Four tests in `backup.test.tsx` then fail. The likely reason is their clock, which `renderRouter` restarts at 0: they need the `performance.now` line that `exam.test.tsx` has (not tried). Please add the first three cases above as tests.

## Suggestions

1. **The same gap in smaller places** (each one seen in a test, please fix together with the blocking one):
   - `sheet.tsx:55`, "Close": the second tap changes an answer of the exam. Use `firstTap`.
   - `check-box.tsx:19`: a double tap on a number in "All questions" flags the new question. Use `laterTap`.
   - `state-line.tsx:38,49`: a double tap on "Change" chooses another state, which ends the practice session and resets the reading place. Use `firstTap`.
   - `study-questions.tsx:62`, "Go to question": same pattern, not tried.
2. **`first-tap.ts:12`:** the time is taken when the code runs, not when the finger taps. If drawing takes more than 400 ms on a slow phone, a waiting second tap counts. From reading, not measured. The time of the touch event would be safer. Please watch for it on the slowest Android phone.
3. **Rules without a test.** All 105 tests still pass without each of these:
   - the time check in `handleCancel` (`exam.tsx:34`). It works: in my probe, "Cancel and delete" after the end of the time saves one attempt;
   - the focus on the new question in the exam (`exam-session.tsx:46`), and on the neighbor after "Remove bookmark" (`review.tsx:69`);
   - the `key` in `results.tsx:48`;
   - `withAnchor` in `exam.tsx:74`. It matters once the exam can be opened from Home (M5-06).
4. **`language === "tr" ? "de" : undefined`** for names of states stands in four components. One small helper would do.

## Answers to the questions

- **Exam rules:** only from shared code (`createExam`, `finishExam`, `isPassed`, `PASS_SCORE`). 16 and 17 points, 30 + 3 questions, and no duplicates are tested.
- **Exactly one attempt:** yes in every case I tried: two taps on the confirm button, time over while open, with the dialog open, in the background, in another tab, and with the app closed. After a change of the state, the exam keeps its own state. `submitExam` checks `startedAt` in the same step in which it saves.
- **Time after returning:** correct at once, in the exam and in its expiry (tested with the event of the system).
- **Navigation:** back never leads into a finished exam, also when it was started from the results. Results, practice, review, and back is correct too. A running exam goes on after leaving and after a restart.
- **Wanted taps:** an answer within 400 ms after "Next" is ignored, as intended. Two different answers in quick succession both count, and so do fast taps on "Next" while reading.
- **Seams in `src/`:** same behavior, only moved. All 2,031 tests of the site, its lint, and its type check pass. I did not compare builds.
- **`catalog.native.ts`:** fine. It is one fixed object, so the expiry effect does not restart.
- **Pictures:** all 43 questions have the file with their own id, and no file is left over. Both bundles contain every picture. They list 41 files, because two pairs are identical (gen-021 and gen-209, be-008 and hh-008).
- **Accessibility in code:** roles, states, and the language of German text are right, and the feedback gets the focus once.
- **Texts:** none hard-coded, no em dashes. The only text about a "page" is replaced by `app.examTime`.

## By hand, before DONE

- VoiceOver and TalkBack: the focus after a number in "All questions", because the sheet is still closing when the focus moves.
- iPhone: the time runs out while a dialog or the sheet is open. The results must appear and react to taps.
- Android: everything, as for M5-02 and M5-03.

## Gates

In the copy: lint and type check of both, all 105 tests of the app, all tests of the site, and the bundle for both systems pass. I did not run `validate:content` or the build of the site.

# Round 2

**Verdict: APPROVE**

Checked: everything that changed since round 1, in a new copy outside the repository. Nothing was tried on a phone or simulator.

- **Must-fix: done.** Both buttons of the dialog go through `firstTap`. My 11 probes of round 1 pass (7 of them failed then), and two new ones: opening the list again right after a jump and then finishing, and the time running out while the list is open. Each saves one attempt and leads to the results.
- **Other guards: done** ("Close" of the sheet, checkbox, "Change", "Go to question"). The clock in `backup.test.tsx` is corrected.
- **New tests:** I removed the guard of the dialog, `onDismiss`, the later focus in reading, the time check when cancelling, and the `key` of the results, one after the other. Each time at least one test failed.
- **Focus after the sheet** (`sheet.tsx`, `choice-sheet.tsx`, `exam-overview.tsx`): correct by the code of React Native. It reports `onDismiss` when the closing animation is over and then gives the old focus back at once. Our focus needs the way through JavaScript, so it should come last. If `onDismiss` never came, only the focus would be missing: the list can still be opened again. Please confirm it with VoiceOver on a real iPhone.
- **`overflow: "hidden"` on answers:** no fault found. The boxes grow with their text, so nothing is cut off, and the button has no content of its own.
- **`modal.tsx`:** matches the real `Modal` in what the tests need (`onDismiss` only on an iPhone, after the closing). Two differences: its content disappears at once, and it never calls `onShow` by itself. So the tests cannot prove what happens during the animation.
- **Site compared with `main`:** same 115 pages and same CSS. 50 pages load one more small script in advance (`on-visibility-change`); apart from that and the hashes in file names, the HTML is the same.

Suggestions, none of them needed now:

1. `answer.tsx:20`: the comment about `overflow` stands above `AnswerButton`, far from the styles it explains. Move it there.
2. `first-tap.ts` stays as it is, for a good reason. Please still try double taps on the slowest Android phone.
3. Suggestion 4 of round 1 (language of the state names) is open on purpose.

The list "By hand, before DONE" of round 1 still applies.

**Gates, in the copy:** app: lint, type check, 121 tests, and the bundle for both systems. Site: lint, `validate:content`, 2,031 tests, and the build. All pass.
