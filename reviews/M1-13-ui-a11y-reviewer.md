# M1-13 UI and accessibility review (round 1)

Verdict: `APPROVE`

No blocking findings. Seven suggestions. Findings 1 to 3 are the ones worth fixing before the commit.

## How reviewed

Headless Chromium already installed on this Mac, against the production build of the frozen copy, plus a read of the source.

- `/tr/test` and `/en/test`, light and dark, measured at 320, 375, 768 and 1280px, with and without a state. I looked at screenshots of a selection: at 375px both languages in both themes, at 768px and 1280px one theme per language.
- Keyboard only, reload, first visit, slow question file, blocked question file, storage that throws, storage that is full, 200% text size (root font size doubled), page without JavaScript, forced colors.

## Passed

- **Layout:** no horizontal scroll at normal text size at any width. "Mecklenburg-Vorpommern" and "North Rhine-Westphalia" fit in the select and in the counts. Umlauts and Turkish characters render correctly.
- **Controls:** the select has a label and a linked hint. The radio group has a `legend`, and each option has a label. The select and radio rows are at least 48px high, and the reload button uses `min-h-11` (44px).
- **Keyboard:** the order is logical, focus is always a 3px outline, and arrow keys change the radio choice. Both choices survive a reload.
- **Contrast:** normal, muted and link text are at least 6.9:1 in both themes. The chosen language is shown by the radio dot and bold text, not only by color.
- **Loading:** no layout shift measured at 375px, with or without a saved state, with the question file delayed by 1.2 seconds.
- **Errors:** with the question file blocked, a clear message and a reload button appear, and the choices are still there. With storage blocked, the notice appears at the top at once. With storage full, it appears after the first change. The state choice still worked in both cases.
- **"Coming soon" cards:** no pointer, no link style, not focusable, and the label is directly under the name. They do not look clickable enough to mislead.
- **Notice:** "independent, not official" and "unofficial translation" are in the footer in both languages, as section 8 of the requirements asks. On a phone the user must scroll to the end to see them. Nothing looks like a government site.
- **First-time user:** the order (state, language, counts, modes) is easy to follow, and the sentences are short.

## Findings

1. `suggestion`: page heading (`page-heading.tsx` or the `h1` in `test.tsx`). **At 375px with larger text, "(Einbürgerungstest)" does not break and the whole page scrolls sideways:** 12px at 130% text size, 71px at 150%, 215px at 200%. Nothing is lost, so it does not block, but people who enlarge text meet it on the main page of the module. The heading text is older than this task. Fix: `wrap-break-word hyphens-auto` on the `h1`. The word already has `lang="de"`, so browsers with German hyphenation can break it well.
2. `suggestion`: `tr.json`, `pages.test.questions.heading`. **"Soruların" is ambiguous.** It means both "your questions" and "of the questions". Right above it, "Soruların dili" uses the second meaning, so the heading reads like an unfinished phrase. Fix: "Çalışacağın sorular".
3. `suggestion`: `tr.json`, `pages.test.modes.review.text`. "İşaretlediğin sorular" can also mean the questions where you ticked an answer, and the exam will have flagged questions too. "Ve" can be read as "both wrong and marked". Fix: "Yanlış cevapladığın veya kaydettiğin sorulara geri dön." Then use "kaydet" for bookmarks in M1-14 and M1-18 as well.
4. `suggestion`: `test.tsx`, `role="status"` around the counts. Every state change updates the region, and a status region is normally read as a whole: "General questions 300, Mecklenburg-Vorpommern 10", right after the select has read the state name. With the keyboard in a closed select, each step changed the value and the region (three steps, three updates). A change of the content language does not trigger it. Polite, but more than needed. Fix: keep `role="status"` always in the page, but only around the loading and error messages, and put the `dl` outside it.
5. `suggestion`: `state-choice.tsx`. In Chromium on macOS the select's arrow sits about 4px from the right border, while the text has 12px on the left. It is visible and works, so this is cosmetic. `px-3` does not move the arrow. Fix, if wanted: `appearance-none` with an own arrow icon and `pr-10`; check it in dark mode and forced colors.
6. `suggestion`: `question-counts.tsx`, Turkish at 360px, a common Android width. The "no state" sentence wraps to two lines, so the area is 80px high instead of the reserved 56px. The mode cards move by 24px after loading and again when a state is chosen. Fix: a shorter text, for example "Eyalet soruları için eyaletini seç."
7. `suggestion`: `stateChoice.label`. "Your state" and "Eyaletin" do not say which state is meant: where you live, or where you take the test. Someone new to the process may hesitate. Fix: say it in the hint, after checking the rule in the official source.

The rest of the Turkish and English reads naturally.

## Not checked

- A real screen reader. Finding 4 comes from the page structure and the recorded updates, not from listening.
- Safari, Firefox, Windows, a physical phone, and the open list of the select, which the operating system draws.
- The text size settings of iOS and Android. Doubling the root font size only imitates them.
- The "newer version" storage notice on screen. I only read its text.
