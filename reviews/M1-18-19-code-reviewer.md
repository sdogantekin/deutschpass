# M1-18 and M1-19 code review, round 1

**Verdict: `APPROVE`**

No blocking findings. Both tasks meet their acceptance criteria. There are five suggestions. I recommend fixing 1 and 2 before the commit.

## Suggestions

1. **suggestion**, `tests/routes/test-exam.test.tsx:113` (from M1-16, I missed it there): the test for a full exam fails at random, so `npm run test` is not a reliable gate.
   - Scenario: the exam draws random questions, and the test expects no text that matches `/correct|wrong answer|explanation/i`. The English texts of 5 of the 300 general questions match (gen-033, gen-136, gen-268, gen-280, gen-283), for example with "incorrect". If one of them comes first, the test fails, in about 1 of 60 runs. It failed in my first run and passed in the next five.
   - Fix: look for the app's own labels instead, for example `queryByText("Correct answer")` and `queryByText("Explanation")`, both `null`.

2. **suggestion**, `tests/routes/home.test.tsx:13`: the test does not catch a home page that loads the questions.
   - Scenario: I added `useCatalog()` to `HomeProgress`, and all 9 tests still passed. `catalog.ts` catches the error that the mock throws. The code itself is right: in Chrome, the home page made no request for the question file.
   - Fix: count the calls of the mock, for example with `vi.hoisted(() => vi.fn())`, and expect none after the summary is shown.

3. **suggestion**, tests: three more deliberate breaks were not caught.
   - `src/components/home-progress.tsx`: hiding the summary when there are exams but no answers. This happens after an exam with no answers. Test: attempts only.
   - `src/components/exam-average.tsx:16`: always the English number format. Test: a Turkish page shows "16,7".
   - `src/components/review.tsx`, key of `ReviewItem`: an item in both lists stays open after switching lists. Test: open it, switch, expect it closed.

4. **suggestion**, `src/citizenship/stats.ts:32`: the home page also counts answers to questions that no longer exist, but `/test` does not.
   - Scenario: with one stored answer for `gen-999`, home shows 6 answered and `/test` shows 4 + 1. This follows from D23 (counting by id, without the catalog) and can only happen after BAMF removes a question.
   - Fix: none needed now. Add one sentence to D23 as an accepted limit.

5. **suggestion**, `src/i18n/locales/en.json:329` and `tr.json:329`: the catalog date is correct (7 May 2025, as in `docs/sources.md`), but it must be changed by hand in both files when the catalog is updated, and the test only looks for "2025".
   - Fix: add a line to the version entry in `docs/sources.md` that says the About texts contain this date.

## Your questions

- **Numbers:** review and practice agree for wrong answers and bookmarks, because both use `selectPractice`. Answers and bookmarks of other states and unknown ids are left out. Home and `/test` agree, except for finding 4.
- **2 correct answers in a row:** after a full review session with every answer right, only the question that already had one correct answer left the list. A test covers a wrong answer in between.
- **`review_session_started`:** once per start with the right type and count, also with a double click.
- **Removing a bookmark:** focus goes to the next item, then to the previous one, then to the heading. A double click removes only one bookmark and opens nothing.
- **Replaced session:** a review replaces a running practice session. Its answers are already saved, so nothing is lost.
- **Readiness and accuracy:** correct without data, with one exam, and with three. Accuracy is rounded down, so 100% means no wrong answer. With unreadable stored data, the pages show the empty state.
- **Home page:** no hydration errors, and nothing from storage in the prerendered HTML.
- **Leftover texts:** gone in both languages, also in the meta descriptions. "Coming soon" remains only for B1.
- **Results page:** no regression found. The new link to the review page appears only with wrong answers. If the exam was for another state, its state questions are not on the review page, and that page says why.
- **Simplicity and i18n:** shared parts are used at least twice. No hard-coded UI text and no em dashes.

## Checked

In a separate copy: lint, `validate:content`, and build pass. The 619 tests passed in 5 of 6 full runs (finding 1). 11 of 15 deliberate breaks were caught, and findings 2 and 3 cover the other four. The production build ran in headless Chrome at 375 and 1280 px without console errors, also with 310 items in the review list.

Not checked: Safari, Firefox, a real phone, a real screen reader, and whether the BAMF link still works.
