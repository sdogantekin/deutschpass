# M1-15 code review, round 1

**Verdict: `CHANGES_REQUESTED`**

Two blocking findings, both with a small fix. The rest is in good shape.

## Blocking

1. **blocking**, `src/components/question-view.tsx:127` with `src/lib/change-and-focus.ts:13`: a double click or double tap on "Next" or "Start" can answer the next question by accident.
   - Scenario: the first click shows the next question at once and scrolls to it. The second click then lands on an answer button that is now under the pointer. In Chrome with the production build, a double click on "Next" recorded an unwanted answer in 8 of 8 tries at 375 px and 8 of 8 at 1280 px, with "Next" in the middle of the screen. A double tap at 375 px did the same in the one try I made. A double click on "Start" did it at 375 px, not at 1280 px.
   - Effect: a random answer is saved in `results`, can put the question on the wrong list, cannot be undone, and sends `question_answered`.
   - Fix: ignore the second click of a double click on an answer button, for example `onClick={(event) => { if (event.detail < 2) onChoose(); }}`. I tried this in my copy: a double click and a double tap on "Next" no longer answer, and a normal click and tap still do. Keyboard clicks have `detail` 0 and are not affected. Add a test, for example `fireEvent.click(button, { detail: 2 })` records nothing. The exam (M1-16) uses the same buttons and gets the fix too.

2. **blocking**, `src/citizenship/practice-session.ts:16-21` with `src/components/practice-start.tsx:71`: an old session can replace the start screen while the user is choosing options. D24 says that a session of another state counts as ended, but the code only hides it.
   - Scenario (reproduced): start a session with Berlin, change to Bavaria on `/test`, and go back to practice. Choose "Answered wrong", then choose Berlin in the state field. The start screen disappears, the old session appears, the chosen options are lost, and focus falls to the page body. In browsers where arrow keys change a select step by step, passing Berlin is enough.
   - So the answer to your question is: keeping the session in memory is harmless, but showing it again is not.
   - Fix: really end it, for example an effect in `Practice` that calls `closePracticeSession()` when `usePracticeSession` returns `null`. Extend the test: be, then by, then be again must show the start screen.

## Suggestions

3. **suggestion**, `tests/routes/test-practice.test.tsx`: two breaks in `src/components/practice.tsx` were not caught.
   - Always using the catalog order (line 43): "Random" would do nothing. Test: mock `Math.random` and expect another first question than `gen-001`.
   - Ignoring the saved content language (line 130): "German only" would show translations. Test as in study mode.

4. **suggestion**, `docs/tracking-plan.md:53-55`: `question_answered`, `question_bookmarked`, and `review_session_started` are still `planned`. Set them to `implemented`, as in M1-13.

## Your other questions

- **Answer leaks:** none found. Before the answer, all four buttons have the same markup, and the explanation is not in the page.
- **Double click or Enter twice on the same answer:** one record and one event. The buttons are gone before the second click arrives. Enter twice on "Next" moves one question only.
- **`flushSync`:** fine. It runs only in event handlers, and it is what makes the point above work.
- **Back, language switch, another tab:** the session survives navigation and a language switch. A state change in another tab ends the view without an event.
- **Events:** `review_session_started` only for wrong and bookmarked, `question_bookmarked` only when adding, in both modes.
- **`QuestionView` for exam and results:** results can use it as it is. The exam needs one small addition: with `onChoose`, `chosen` is ignored today, so the selected answer cannot be shown.
- **Study mode refactoring:** no regression found. The shared parts are used at least twice.

## Checked

Lint, 533 tests, `validate:content`, and build pass in a separate copy. 8 of 10 deliberate breaks were caught (finding 3 has the other two). No hard-coded UI text, no em dashes, no console errors. Not checked: Safari, Firefox, a real phone, and a real screen reader.

# Round 2

**Verdict: `APPROVE`**

Both blocking findings are fixed, and findings 3 and 4 are done. There is one new suggestion.

## New finding

5. **suggestion**, `src/components/bookmark-toggle.tsx:16`: the second click of a double click on "Next" can still hit the bookmark. This has the same cause as finding 1, and I missed it in round 1.
   - Scenario: at 375 px, with "Next" at the bottom of the screen after answering, 3 of 8 double clicks added a bookmark to the next question and sent `question_bookmarked`. By the same path, an existing bookmark would be removed. None of 8 did it at 1280 px.
   - Not blocking, because the checkbox shows the change and one click reverts it. It is still worth fixing now, since the user may not notice it.
   - Fix: on the label, `onClick={(event) => event.detail > 1 && event.preventDefault()}`. In my copy this gave 0 of 8, a normal click still works, and the route tests pass.
   - Also seen: 2 of 8 double clicks hit "Next" again and skipped a question. "Previous" brings it back, and a guard there would also block fast clicking on purpose, so I would leave it.

## Checked in a separate copy

- **Gates:** lint, 537 tests, `validate:content`, and build pass.
- **Finding 1**, production build in headless Chrome at 375 and 1280 px: 0 accidental answers in 32 double clicks on "Next" and 4 on "Start". A double click on "Next" towards a question with a picture does not open the picture. Enter opens it. Enter on an answer is covered by a new test.
- **Finding 2:** the scenario from round 1 now keeps the start screen, the options, and focus. A state change from another frame of the same site, which sends the same `storage` event as another tab, closes the session. It stays closed when the first state comes back.
- **Options** are kept after "New practice".
- **Sticky bar:** stays at the bottom at 375x700 and 320x560, is not sticky at 375x420, and covers no focused element when moving with Tab. No sideways scrolling. The code is small and explained.
- **Tests:** 5 of 5 deliberate breaks were caught (answer guard, picture guard, closing the session, random order, saved content language).

Not checked: Safari, Firefox, a real phone, and a real screen reader. Double taps were not repeated in this round. In round 1 the same guard stopped the one I tried.
