# M5-06, code review, round 1

**Verdict: CHANGES_REQUESTED** (one blocking finding, small fix)

Reviewed: all uncommitted files, against D76, D53, and the site. Experiments ran in a copy outside the repository. Nothing was tried on a phone or simulator.

## Must fix (blocking)

1. **`mobile/src/components/name-value.tsx:10`, used in `section-box.tsx` (`SectionPart`): on Android, the rows on Home are buttons without a name.** `NameValue` is `accessible`, and it stands inside a button that is focusable itself. React Native builds the name of a button from its children, but leaves out those that can have the focus (`getTalkbackDescription` in `ReactAccessibilityDelegate.kt`). So for "Practice", "Your mistakes", "Exam simulation", "Vocabulary flashcards", and "Mini lessons", TalkBack should find a button without a name, and then the text as a separate stop that is not a button. Found by reading the code of React Native, not tried with TalkBack. The iPhone is not affected, and the tests cannot see it.
   - Fix: `accessible` only where `NameValue` stands alone (`my-progress.tsx`), for example with a `View accessible` around it there. Without `accessible` in `NameValue`, all 247 tests still pass.

## Suggestions

1. **`practice-summary.tsx:46` still uses `dismissTo`.** Practice now also starts on Home. With the results open in the test tab, "Mistakes and bookmarks" leads to the review, and back then to the old results before the start screen (seen in a test). No second start screen, and nothing finished. With `openInTab("/test/review")`, back led to the start screen in all five states I tried, and all tests pass.
2. **`open.ts`, for M5-07:** `useOpenInTab` expects the tabs at the bottom. If the app starts directly on a screen above them (a link like `deutschpass://exam`, later perhaps the reminder), that screen stays below: results, test, home, and then the exam screen again (seen in a test). Nothing in the app does this today. Let the reminder open a tab, or give the root layout an anchor.
3. **`box-heading.tsx:23`:** `dynamicTypeRamp` has no effect any more, because `WholeWords` turns the scaling of the system off. With large text, these headings now grow as much as the normal text, until the longest word fills the line. Remove the line, and look at the headings once with the largest text.
4. **Rules without a test.** All 247 tests still pass without each of these:
   - the lower limit `MIN_SCALE`, and `isLarge`, in `text.tsx`;
   - no limit in the cells of `lesson-table.tsx`;
   - fewer bars in `exam-chart.tsx`, and more than one row in `week.tsx`, with large text;
   - in `use-mixed.ts`, that a practice round never hides due cards (D41). Home uses this now too;
   - `firstTap` on the links of the About page.
5. **`home.test.tsx`, "the marks of a lesson are not shown as brackets" does not prove it:** it also passes without `marks={{}}` in `home-today.tsx`. No lesson has [brackets] in its description today, so it needs a lesson made for the test, or it can go.

## Answers to the questions

- **`useOpenInTab`:** right from Home, My progress, the exam, decks, and lessons. The tests cover 20 combinations of link and open screens. Without the closing in the tab, above the tabs, or the anchor, some of them fail. Double taps on the next step open one screen.
- **`WholeWords`:** no double scaling. The words in [brackets] inside take over the setting of the text around them, on both systems (from the code of React Native). Sizes and line heights at 0.8, 1, 1.5, and 3.1 are right in a test. A change while open works, because the size is read anew and the text is replaced. The cost is as before: the same calculation for each text. From Android 14 on, the system makes large text grow less than small text, and `WholeWords` does not. So texts with and without it can differ there. Look at it in M5-08.
- **Home and progress numbers:** only from shared code. `homeStep` has the same cases in the same order as the site before.
- **First question:** saves nothing, tested with the saved data.
- **Site:** I built the last commit and this change. Same 115 pages, same CSS. Apart from hashes in file names, only the two home pages differ, and there only in the order in which scripts are loaded in advance.
- **Texts:** none hard-coded, no em dashes. Both notices are on the About page, and the note about independence is on every start screen.
- **Needless or double code:** nothing worth changing, apart from suggestion 3.

## Gates, in the copy

App: lint, type check, 247 tests, and the bundle. Site: lint, `validate:content`, 2,031 tests, and the build. All pass.

# Round 2

**Verdict: APPROVE**

Checked: what changed since round 1, in the copy outside the repository. `src/` and `content/` have not changed. Nothing was tried on a phone or simulator.

- **Must-fix: done.** `NameValue` is no longer `accessible`. On My progress a view around it is, so there it is still one stop. The new test looks at 16 screens and fails if the old state comes back. It checks the cause, not TalkBack itself.
- **Practice summary: done**, with a test for the way from Home with the results open.
- **Chart:** all 8 exams fit at 320 in both languages. With the largest text only the newest ones remain, and the screen reader still gets all.
- **First question:** two scrolls start after the answer, the one of `QuestionView` and the new one. The new one comes second and never stops higher, so it decides (from reading). The result stays in view.
- **Tests:** I took out 10 rules of this round and of round 1, one at a time. Each time at least one test failed, also the one about [brackets].

Suggestion, not needed now: box headings stop at 39 (1.95 times 20), but normal text of 16 can reach 57 at the largest size of an iPhone. So a heading can be smaller than the text below it. Look at it once in the simulator.

By hand, in M5-08: the rows on Home with TalkBack, and the text sizes from Android 14 on.

**Gates, in the copy:** app: lint, type check, 273 tests, and the bundle pass. The gates of the site were not run again, because nothing of it changed.
