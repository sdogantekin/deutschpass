# M3-08: code review of the name, the address, and the entry points of the mini lessons, round 1

Verdict: `APPROVE`, one suggestion.

## Finding

1. **suggestion**, tests: 3 of 10 deliberate breaks were not noticed. The code is right in all three places.
   - `attempts.length === 0` in `NextStep` (`src/components/home-today.tsx`): a user with lessons and a finished exam, but no answered practice question, must see the questions, not the next lesson.
   - `leaveTipExercises` on the dark box of the home page and in `src/components/lessons-box.tsx`: after going away in the middle of the exercises, the link must open the lesson, not the exercise.

## What you asked

- **Old name and address:** nothing left on any prerendered page, in page titles, or in the texts of both languages. Only file names, keys, the content folder, saved data, and events say "tip" (D59). `/b1/tips` shows the not-found page, as decided.
- **"Coming soon"** is gone from home, Deutsch B1, and About.
- **Dark box:** running exam, waiting cards, next lesson, questions. The lesson comes only for users with at least one lesson done and no test answers or exams, also when today's cards are finished. With all lessons done, the questions come.
- **Counts** come from `FACTS.tips` in one small helper that home, Deutsch B1, and the list share. A slug that no longer exists is not counted: with only such a slug saved, all places show 0 done and the first lesson.
- **Bundle:** in Chromium, home and Deutsch B1 do not load the file with the lessons. It is loaded early only when a finger or the pointer is on a link to a lesson. With 15 lessons it has 43 KB compressed, below the limit of 100 KB in D56.
- **Hydration:** no console errors on home, Deutsch B1, and a lesson, for new users and with saved lessons.
- **Events:** the row sends `section` and the dark box `continue`, both with `b1`. The links on Deutsch B1 send nothing. This matches the tracking plan.
- **Dead strings:** none found.

## Checked

In a copy outside the repository: lint, `validate:content`, build, and 1628 tests pass.

# Round 2

Verdict: `APPROVE`, one small suggestion.

- **Size:** the file of a lesson page has 58 KB compressed with gzip (171 KB before) with all 20 lessons. The limit in D56 is 100 KB. Home, Deutsch B1, and the list still do not load it.
- **Next lesson by `order`:** one function, `nextTip`, for home, Deutsch B1, and the result, so they agree. After a lesson comes the next open one by number, then the first open one. A slug that no longer exists still counts nowhere.
- **`next-lesson.tsx`:** shared by the result and Deutsch B1, small. The result now uses `MainLink`, so the copied button style is gone.
- **Done sign in the list:** only the check mark is visible, and "Done" stays for screen readers.
- **Marks with a hyphen:** an ending like "-en" does not break after its hyphen. Other marks still wrap.
- **Page title, removed texts:** the title is "lesson | Deutsch B1 | Deutschpass". No text is left without use.
- **The tests from round 1** are there and notice the breaks.

1. **suggestion**, `src/components/tip-result.tsx:42`: no test notices if the result forgets the current lesson (`nextTip(done)` instead of `nextTip(done, tip)`). Then it would offer the first open lesson instead of the one after this. The function itself is tested. A test that finishes a lesson in the middle while the first one is still open would cover it. 8 of 9 deliberate breaks were noticed.

Checked in a copy outside the repository: lint, `validate:content`, build, and 1631 tests pass. No console errors in Chromium on home, Deutsch B1, and a lesson.
