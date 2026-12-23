# M2-07 code review, round 1

**Verdict: `APPROVE`**

No blocking findings. The change meets the acceptance criteria that code and tests can show, follows D30, D32, and D36, and every changed line belongs to the task. Focus after Back and 200% text size need a browser and are left to `ui-a11y-reviewer`.

## Suggestions

1. **suggestion**, `src/routes/b1.tsx:24`: the link to the cards does not ignore the second click of a double click.
   - On a wide screen, the B1 card on the home page and this full-width link are in about the same place. A double click on the home card can therefore skip `/b1` and open `/b1/cards`. This comes from reading the layout; I did not try it in a browser.
   - Fix: add `onClickCapture={ignoreSecondClick}`, as in `BackLink` and `ButtonLink`.

2. **suggestion**, `tests/b1/decks.test.ts:8`: the test compares with every file in the folder. A `.DS_Store` from the macOS Finder makes it fail, although `validate-content.ts` and D32 look only at `.json` files.
   - Fix: `readdirSync("content/b1/decks").filter((name) => name.endsWith(".json"))`.

3. **suggestion**, `src/i18n/index.ts:18`: no test notices if `escapeValue: false` is removed. No text needs it yet, because only numbers are inserted, so nothing is wrong today.
   - Fix: in M2-08, test the page title of a deck named, for example, "Bread & butter". The deck title in `tests/routes/b1-cards.test.tsx` does not go through `t()`, so it does not cover this.

4. **suggestion**, `src/routes/b1-cards.tsx:28`: no test covers the case where the draft hint must disappear (all cards `reviewed`). Showing the hint always passes all tests.
   - Fix: one test with reviewed cards only.

## Checked

- **Gates:** lint, 970 tests, `validate:content`, and build pass in my copy. It had seven decks: Einkaufen and Freizeit did not exist yet.
- **Decks only on the B1 pages:** in the build, the cards are only in the `b1-cards` file (100 kB, 32 kB compressed). The HTML of `/tr`, `/tr/test`, `/tr/b1`, and `/en/about` does not refer to it. The HTML of `/tr/b1/cards` contains no cards. The home page test fails if the page imports the decks.
- **Hydration:** the deck list hydrates with a saved limit of 30 without a warning or a mismatch.
- **Real decks in tests:** no test depends on their words, titles, or counts, so new or corrected decks do not break them.
- **`escapeValue`:** the existing texts insert only numbers, and `src` has no `innerHTML`, so nothing changes for them.
- **Texts:** all new locale keys are used, `comingSoon` is gone everywhere, and there is no hard-coded UI text and no em dash. The draft hint is visible, and no events were added.
- **Deliberate breaks:** 17 in my own copy, 12 noticed. Two of the other 5 are suggestions 3 and 4. The rest are the bold due count, `role="status"` on the cards left, and the German marking in the back link, which are minor.
