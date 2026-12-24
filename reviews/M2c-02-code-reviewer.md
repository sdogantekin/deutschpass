# M2c-02: code review, round 1

Verdict: `APPROVE`

Reviewed: the uncommitted change on `preview-address` on top of e666e98. No blocking findings.

## Findings

1. **suggestion**, `src/routes/test-practice.tsx:24`: a double tap on "Start practicing" can answer the first question, if the phone reports both taps as single clicks (`detail` 1).
   - **Why now:** the button leads straight to a question, and the answers can appear under the finger. Before, the start screen came in between. The answer is final and saved. `DoubleClickGuard` has no `minGapMs` here, unlike on the card pages.
   - **Seen:** in Chromium at 375 x 629, with two scripted clicks with `detail` 1. The second one answered in 2 of 12 tries after 150 ms, and in 5 of 12 after 250 ms. With Chromium's own touch events (`detail` 2) it never happened (48 tries). I had no iPhone. M1-23 notes that simulated touch in WebKit reports `detail` 1, but that a double tap on "Start" was fine on the human's iPhone.
   - **Why not blocking:** no criterion of this task covers it, and the only evidence from a real phone says that it works.
   - Fix: `minGapMs={400}`, as on the card pages. In my copy, 21 tests then fail, probably because they click within 400 ms, so they would need a pause. Otherwise, ask the human to double tap this button on the iPhone in the next preview.

2. **suggestion**, `src/routes/test.tsx:69`: Cmd or Ctrl plus click opens a new tab, but leaves a request in this one. Browser Forward to the practice page then starts a session by itself (seen in Chromium). D46 wants a request to be valid only for its own navigation.
   - Fix: call `requestStart` only without a modifier key.

3. **suggestion**, tests: four breaks were not noticed. The present code is correct.
   - `src/components/practice.tsx:147`: `translation` taken from the saved value instead of the page language. Test an answer on an English page with `de_tr` saved, and expect `en`.
   - `src/components/exam-start.tsx:41`: the button always says "Hide translation". Expect "Show translation" after a click.
   - `src/routes/test.tsx:72`: "Continue practicing" only from the second answer on. Test with exactly one answer.
   - `src/components/translation-toggle.tsx:26`: the second click of a double click also counts.

4. **suggestion**, `README.md`: say that the dev server needs a restart after a change in `content/` (D46). Otherwise the totals can look wrong without a reason.

## Checked

- **Gates:** lint, 1201 tests, `validate:content`, and build pass in my copy.
- **Saved values:** all four values of `contentLanguage` behave as in D45 in both languages. The saved shape and its version are unchanged.
- **Hide and show:** all places use the one button in `QuestionView`, plus the exam start screen. In a running exam in Chromium, hiding, a reload in the other language, and showing again kept the start time, the 33 questions, and the answer. The exam logic is not touched.
- **Content facts:** they are right in the dev server, tests, and build. Without `gen-006` the build stops with a clear message. The chunk of `/test` is 8.9 KB (2.9 KB compressed). The facts are in no other page, and the counts are not copied by hand.
- **Start request:** it starts once. It waits on a slow connection without painting the start screen first, and is dropped when the user goes elsewhere. A reload starts nothing, a running session goes on, and a finished one is replaced.
- **`nextPractice`, `countToReview`:** as in D46 and D48. An id that is no longer in the catalog still counts, like in `countAnswered`, as D48 says.
- **Results page:** right with and without an exam.
- **Events:** as planned, and `nextPractice` sends no `review_session_started`. The tracking plan still says "planned" and "will be retired" for this task. `requirements.md` 4.3 no. 6 still has the old text. Both are for their owners.
- **Leftovers:** no unused locale keys, the same keys in TR and EN, no em dashes.
- **Words on `/test` for a new user,** with the back link and without the states: 34 in TR, 40 in EN. Half of 73 is about 36, so EN is slightly above. M2c-06 measures again.
- **Deliberate breaks:** 23 in my copy, 19 noticed. The other four are in suggestion 3.
