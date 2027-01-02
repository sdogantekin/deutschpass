# M5-06 UI and accessibility review: Home, My progress, About in the app

Verdict: **CHANGES_REQUESTED** (one must-fix)

Reviewed from the code only: all uncommitted files, compared with D76, `PROJECT.md`, and the site. No simulator, no screenshots, no screen reader. Contrast and widths are calculated, word widths with the system font of macOS. Lint, typecheck, and the 247 tests of the app pass here. The legal pages are not part of this review.

## Must fix

1. **TalkBack: the rows on Home are buttons without a name** (`NameValue` inside `Row` in `section-box.tsx`).
   - `NameValue` is `accessible`. On Android this makes it focusable (`setAccessible` in `ReactViewManager.kt`), and React Native leaves focusable children out of the name of the button around them (`getTalkbackDescription` in `ReactAccessibilityDelegate.kt`).
   - Result: "Practice", "Your mistakes", "Exam simulation", "Vocabulary flashcards", and "Mini lessons" are each two stops: a button with no name, then a text that is not called a button.
   - The iPhone is not affected, and the tests do not see it, because they join the texts themselves.
   - Fix: make `NameValue` `accessible` only where it stands alone ("My progress"), not in a row. Or give the row `aria-label={`${name}, ${text}`}` and take `accessible` away there.
   - Read in the installed React Native, not heard.

## Suggestions

1. **The chart shows 7 of the 8 exams at 320 at the normal text size** (`exam-chart.tsx`). The comment says that this happens only with large text, and the site shows 8. A gap of 2 and a bar of at least 20 on narrow screens, as on the site, give 8 in both languages. From 360 on all 8 fit. At 200%, 3 (EN) or 2 (TR) remain at 320; acceptable, because "All results" has the rest.
2. **Android: `WholeWords` may now be larger than the other texts.** From Android 14 on, the system enlarges big text less than small text. `WholeWords` multiplies everything by the same `fontScale`, while plain `Text` follows the system. At 200%, a heading of 28 would be 56 instead of about 37, and 16 would be 32 instead of about 28. Nothing breaks, but texts beside each other differ. Check on Android; if so, work out the size with the system's own scaling.
3. **`dynamicTypeRamp` in `box-heading.tsx` no longer does anything**, because an iPhone ignores it with `allowFontScaling={false}`. Box headings now grow in full, until a word fills the line: above about 200%, a short one like "Backup" is larger than the title of the screen. Remove the line, or limit headings in `WholeWords`.
4. **After the first question, the two ways to go on may be out of view** (`first-question.tsx`). The app scrolls to the end of the explanation; the site also brings "What would you like to do next?" into view if there is room. Check, and include it if needed.
5. **The text of the empty "My progress" is plain `Text`** (`NoProgress`). At the largest size, "görünecek." needs almost the whole line at 320. `WholeWords` is safe.

## Check in the simulator

- Home at 320, normal size: numbers that do not fit beside the name go below it ("Exam simulation", "Last: 12 / 33, goal 17"). Does the list still look calm?
- Week at 320: seven days fit at the normal size. From about 1.2 times on, one day goes into a second row. Same idea as on the site.
- Chart at 320, TR, 200%: "Geçme" and "17" at the line, two bars, no number on the line.
- Chart in dark mode: the dashed line is weak on full green bars (1.6:1; light 2.5:1). It is clear between the bars, and passed bars are also full, so no must-fix.
- First question at 320 and the largest text: answers and both buttons in the box.
- `WholeWords` with a running change of the text size: lessons, a card, tiles, a table, letters of the last line.

## Only a real phone can show

- TalkBack: after the fix, each row on Home is one stop with name, number, and "button".
- VoiceOver and TalkBack: where the focus is after a row on Home opens a screen in another tab.
- VoiceOver and TalkBack: "This week" is not an extra, confusing stop before the days.
- The chart is one picture, and all its exams are read with date, score, and result.

## Checked and good (in the code)

- **All users of `WholeWords`:** each one has a text size, so none falls back to another one. Line height grows with it. Bold words in [brackets] take the size of the text around them and are not enlarged twice. Tables have no limit, as before. The insets of the new screens fit their boxes.
- **Tap areas:** rows, links, and buttons are at least 48 high. Buttons below each other are equally wide.
- **Contrast:** texts at least 6.3:1 in light and 7.4:1 in dark, icons at least 3.8:1.
- **Not only color:** passed bars are full and reach the line, failed ones are outlined; words in progress are striped and named with a number; practiced days have a tick, today a dot and an underlined name.
- **Screen readers:** chart, days, and week have a text; bars and day signs are hidden; German question, answers, and the title of the catalog are marked as German; the focus moves to "Your answer is ...".
- **Notices:** both are on About, the independence note is on all four start screens, with the way to About below it. Nothing looks official.
- **Texts:** all through i18n, TR and EN, no em dashes, no new small notes. "Page" appears only for the page of BAMF on About, which is right. The texts with "browser" or "reload" are not used in the app.

# Round 2

Verdict: **APPROVE**

Read the changed code again; lint, typecheck, and the 273 tests of the app pass here. No simulator, no screen reader.

- **Must-fix done.** `NameValue` is no longer `accessible`, so on Android the rows on Home get their name from their texts. On "My progress" a `View accessible` around it keeps name and number together. The new test looks for focusable parts in buttons without a label on 16 screens.
- **Suggestions 1, 3, 4, 5 done.** By calculation, 8 exams fit at 320 in both languages, with bars of 21 or more, wide enough for two digits. Box headings stop at 39 points, about the size of the screen title at 200% and smaller above. After the first question, the ways to go on come into view, and the result stays; the second scroll never goes less far than the first.
- **Suggestion 2 (font scaling of Android 14+)** is left for M5-08, as accepted.
- **No new faults found.**

Check in the simulator: answer the first question at 320x568. Two scroll movements start right after each other; it should look like one. On a small phone the marked answers may move out of view; the result and the right answer stay as text.

Only a real phone can show: TalkBack reads each row on Home as one button with its name and number.
