# M2-09: Streak and progress, code review

Round 1, `code-reviewer`

**Verdict: `APPROVE`**

No blocking findings. All acceptance criteria are met.

## Suggestions

1. **suggestion**, `src/components/cards-today.tsx:36`: the check `newCardsLeft(...) > 0` can never change the page. `hasCards` is used only together with `isAtRisk`, so the last rated day is before today. `newCardsLeft` then returns the whole limit, which is at least 5. With the check replaced by `true`, all tests still pass.
   - Fix: `const hasCards = stats.due > 0 || stats.new > 0;`, and remove the import of `newCardsLeft`.
2. **suggestion**, `src/components/cards-today.tsx:35`: no test notices if `stats.due > 0` is removed from `hasCards`. Someone who has started every card and has some due would then no longer be asked to keep the streak.
   - Fix: a test with no new cards left, one due card, and the last practice yesterday, which expects the "keep your streak" text.
3. **suggestion**, `src/components/home-b1-progress.tsx:27`: no test notices if `MarkGerman` is removed from the heading.
   - Fix: check that "Deutsch" in this heading has `lang="de"`.

## Checked

- **Gates:** lint, 1036 tests, `validate:content`, and build pass in my copy, taken before the first files of M2-11 appeared.
- **Home page loads no decks:** in the build, the cards are only in the `stats` file. Neither the home page nor `/test` imports it, directly or indirectly, and in Chromium `/tr` and `/en` do not request it. A test also fails if the home page imports the decks.
- **Hydration:** `/b1` is prerendered with placeholders, and the home page without a summary. In Chromium, `/b1` and the home page in both languages show no console errors with saved progress, and neither does `/en/b1` with empty storage.
- **Removed cards:** they do not count as due on `/b1`. They do count in "Cards practiced" on the home page, as D36 accepts.
- **Streak and midnight:** the streak is still shown on the day after the last practice and gone the day after that (D34). The texts change at midnight without a reload.
- **Events:** no new events, and the summary link sends no `module_selected`. The uncommitted change in `docs/tracking-plan.md` was not in my brief, but it describes this behavior correctly.
- **Box on `/b1`:** the link covers the whole box, also over the new texts, and the guard against a second click is still there.
- **Texts:** TR and EN have the same keys and placeholders, all new keys are used, and there are no hard-coded UI texts and no em dashes. About no longer says that the B1 part is being built.
- **Scope:** every code change belongs to the task.
- **Deliberate breaks:** 23 in my copy, 19 noticed by the tests. Three of the others are the suggestions above. The fourth, leaving out the check for a missing day in `cards-today.tsx`, should be stopped by the type check, because `today` can be `null`; I did not run that.
