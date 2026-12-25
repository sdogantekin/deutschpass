# M3e code review, round 1 (M3e-01 and M3e-02)

**Verdict: CHANGES_REQUESTED**

One blocking finding, a small fix. The rest of the package is good.

## M3e-01: Menu, language, names

1. `blocking`, `src/components/question-image.tsx:39`, with `src/root.tsx:37`: the new `viewport-fit=cover` lets the enlarged picture go under the camera of an iPhone held sideways. The dialog is `fixed inset-0`, so the new padding of `body` does not reach it. With insets of 47 px at the sides, the picture starts at 0 px and the button "Kapat" at 12 px. The picture does not scroll further to the right, so its left edge can stay hidden. Before this change, the browser kept the page out of that area. Measured with simulated insets in Chromium, not on an iPhone. Fix: padding on the dialog with `env(safe-area-inset-*)` on all four sides.
2. `suggestion`, `src/routes/b1.tsx:29`: `MarkGerman` around "German B1" / "Almanca B1" does nothing any more, because "Deutsch" is no longer in its list. Fix: remove it and its import.
3. `suggestion`, `src/i18n/locales/en.json:360` and the same key in `tr.json`: `pages.deck.words_one` and `words_other` are unused since the deck shows "0 / 40". Fix: remove them.

## M3e-02: "My progress", deck colors, celebrations

4. `suggestion`, `tests/routes/progress.test.tsx`: no test notices if the wrong questions of a state that is no longer chosen are counted too. The code is right (`countWrong`). Fix: add one wrong answer of another state to a test.

## Checked

- Gates in a copy of the working tree, with the newest tests: lint, content, build, 1788 tests, all pass.
- Menu: right on every route in `routes.ts`, with a slash at the end, and on unknown addresses. One `<nav>`, in the prerendered HTML too. In Chromium at 320, 390, 768, 1280 and 844 x 390, the menu does not move while loading, the footer ends above it, and nothing scrolls sideways.
- Safe areas: menu, header, and the bars at the bottom are right with simulated insets, apart from finding 1.
- Numbers on `/progress`: right for versions 1 to 3, version 4 with ten exams, another state chosen since, a deleted card, a deleted lesson, and damaged data. Days use the same rule as the week. Opening the page changes nothing in the saved data.
- Loading: the page needs no questions and no decks. It is prerendered in both languages. There is no sitemap, and it is as open to search engines as the other pages.
- Celebrations: once per occasion, not after a reload, a language switch, or coming back. They live in memory only. A lesson needs 3 of 5 right answers.
- Events follow the tracking plan: one per tap from outside the section, none for "Home".
- No new dependency, no change in `src/progress`, no em dashes.
- 11 deliberate breaks: 10 fail a test, the other is finding 4.

# Round 2

**Verdict: APPROVE**

Findings 1 to 4 of round 1 are fixed. No new findings. Only the changes since round 1 were checked.

- Finding 1: with simulated insets, the enlarged picture and its button now start inside the safe area, sideways (47 px) and upright (115 px, below the button). `confirm-dialog.tsx` keeps clear of the sides too. Simulated in Chromium, not on an iPhone.
- Findings 2 and 3: `MarkGerman` on the German page and the unused texts are gone.
- Finding 4: the new test fails when `countWrong` ignores the state.
- `practice-days.tsx`: no box without a day in the last four weeks. A test fails without this rule. `progress-box.tsx` is the old box in its own file, now used by two components.
- `menu.tsx`: ten screen sizes from 320 x 568 to 1280 x 800, in both languages: no sideways scrolling, targets at least 44 px high, no icons on low screens.
- `question-view.tsx`: the frame of the chosen answer is drawn inside the box.
- `button-link.tsx` and the forced colors: only read, not looked at in a forced colors mode.
- Gates in a copy of the working tree: lint, content, build, 1790 tests, all pass.
