# M5-05, code review, round 1

**Verdict: CHANGES_REQUESTED** (one blocking finding, small fix)

Reviewed: all uncommitted files, against D76, D61, and the site. Experiments ran in a copy outside the repository. Nothing was tried on a phone or simulator.

## Must fix (blocking)

1. **`mobile/src/components/screen.tsx:65`: buttons on finished M5-04 screens become very tall.** The content of every `Screen` now has `flexGrow: 1`. `Button` has `flexGrow: 1` too (`button.tsx:93`, for two buttons beside each other). So a button that stands directly in the content takes all free room when the content is shorter than the screen.
   - "Mistakes and bookmarks" after a practice round (`practice-summary.tsx:45`): always a short screen. Calculated with Yoga, the layout engine of React Native, for a screen with 560 of room and 178 above the button: 302 high instead of 48.
   - Same pattern, when the content is short: "Finish exam" (`exam-session.tsx:92`), "Go to question" (`study-questions.tsx:65`), "Go to the exam simulation" without results (`results.tsx:36`). Also a `bar` that is a single button, when large text moves it into the content.
   - Fix: let only the flashcard and the word of the game fill the screen, for example with a prop `fills` of `Screen`. Or take `flexGrow` out of `Button` and give it only to buttons in `SideBySide`. Then look at the four screens in the simulator.

## Suggestions

1. **`open.ts:29`, `closeTo("/b1")` can leave two start screens in the tab.** Way: All mini lessons, a lesson, its deck, finish, "See all decks". The right screen appears, but the tab then holds start, lessons, start (seen in a test). Back leads to the list of lessons and then to the start again, and every such round adds more. It never leads into something finished. `if (router.canDismiss()) router.dismissAll();` before `dismissTo` fixed it in my test, and the card and lesson tests still passed.
2. **Rules without a test.** The tests for cards, game, lessons, questions, practice, and screens still pass without each of these:
   - `celebrateDoneDay` in the app (it works: confetti appears in my probe);
   - "a running mixed session goes on" (`mixed-cards.tsx:39`; works in my probe);
   - a practice round saves nothing, and a repeat counts as "No" (`flashcard-session.tsx:55-56`). The existing test compares the saved data, but on the same day the shared code ignores a second "Yes" anyway. A test over midnight would notice;
   - `leaveTipExercises` in `openLesson`, `endOtherTipSession`, back to the top after a round, the `key` of the lesson, no confetti after few right answers;
   - `useShowSolution`, now also used by M5-04: only the calculation (`offsetForEnd`) is tested.
3. **`lesson-exercise.tsx:110`: quick corrections are lost.** After a word is taken back, every tap within 400 ms is ignored, also a wanted one on another word. The site counts them. The other words in the pool do not move, so at least placing could count.
4. **`flashcards.tsx:43`: short flash, from reading only.** "Continue with the mixed deck" starts the new session before the screen is replaced, so the deck behind it shows its start screen for a moment. The site prevents this on purpose (`content()` in `flashcards.tsx`).
5. **`copy-button.tsx:28`:** a second copy within 3 seconds does not start the time again. The site does.
6. **Double code:** about 40 lines of setup are the same in `cards`, `game`, and `lessons.test.tsx`. The word with its article is put together in four components, as on the site. No component is needless.

## Answers to the questions

- **Due dates, limits, ratings:** only from shared code. Each rating is saved once: with double taps, after leaving and coming back, and when another session replaces this one. The save is synchronous, so closing the app loses only the session, as a reload does on the site. With a change of the day in an open session, the ratings count for the new day, as on the site.
- **Mixed deck:** same rules as the site, also the limit of 40.
- **Word game:** right. Quick taps on different letters all count, and a double tap on the last letter or on "Next" does nothing else. Nothing is saved.
- **Lesson questions:** the lesson is marked as done once, with the last answer. A round that is not over goes on later, a finished one does not come back.
- **Navigation:** back never led into a finished session in any way I tried. See suggestion 1.
- **Seams in `src/`:** same behavior, only moved. I did not compare the built pages with those before.
- **Shared parts of the app:** `question-view`, `button`, and `text` behave as in M5-04. `scroll.tsx` only measures the height again before it scrolls. The change in `screen.tsx` is the blocking finding.
- **`expo-clipboard`:** the version that Expo 57 asks for. The use is right on both systems.
- **Accessibility in code:** roles, states, language of German text, and focus are as in M5-04. For the gaps (TalkBack and the card, language of the meaning), see the UI report.
- **Texts:** none hard-coded, no em dashes.

## Gates, in the copy

App: lint, type check, 182 tests, and the bundle for both systems. Site: lint, `validate:content`, 2,031 tests, and the build. All pass.

# Round 2

**Verdict: APPROVE**

Checked: the new state of `mobile/`, in a new copy outside the repository. `src/`, `tests/`, and `content/` have not changed since round 1. Nothing was tried on a phone or simulator.

- **Must-fix: done.** Only the flashcard and the word of the game use `fills`. A `bar` inside the content has a box of its own, so its button keeps its height.
- **`closeTo`, quick corrections in a sentence: done.** The double tap on a placed word is still ignored, and quick taps on other words count.
- **Tests:** I took out 12 rules, one at a time. 10 are now noticed. Not noticed: the box around `bar`, and that `question-view.tsx` calls `useShowSolution` (the hook itself is tested).

`word-width.tsx`, from reading it and the code of React Native:

- **Start:** not blocked. The screens do not wait for the measuring. In this React Native the sizes come back at once in the layout effect, so the real widths should be there before the first picture.
- **Failure:** if one letter gives no width, all letters count as 0.65. The app works, and words only grow a little less or more than they could. The hidden letters then stay on the screen tree, unseen and hidden from screen readers.
- **Text size changed while open:** right. The widths are parts of the text size, and the size itself is read anew.
- **Bold text or another font chosen while open:** the old widths stay until the app starts again. Then some words could break. Rare, no fix needed now.
- **Memory:** one small list of numbers. The hidden texts go away after the measuring.
- **Letters:** every letter of the content and of the texts is measured, apart from a few signs such as "&" and "@", which count as 0.65.

Suggestions, none of them needed now:

1. M5-06: when Home opens a deck or a lesson, test `closeTo("/b1")` again with the list of lessons open in the tab. `dismissAll` then ends on Home, so the second start screen could come back. From reading, not tried.
2. Open from round 1: the short flash before the mixed deck, and the time of a second "Copy".

By hand, before DONE: "Mistakes and bookmarks" after practice and the lesson tables in the simulator; on Android also the first start, for the measuring.

**Gates, in the copy:** lint, type check, 191 tests, and the bundle for both systems pass. The gates of the site were not run again.
