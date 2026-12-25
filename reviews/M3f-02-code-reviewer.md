# M3f-02 code review, round 1

**Verdict: APPROVE**

## Must-fix

None.

## Optional

1. `suggestion`, `docs/decisions.md`, D67, "Loading in advance": it says that `PrefetchPageLinks` adds its links only in an effect, so they are not in the HTML. That is wrong. Without `isReady`, the build puts `modulepreload` links for the mixed deck and the cards into the prerendered `/b1`. The code and its comment in `src/routes/b1.tsx:27` are right. Fix: correct the sentence in D67.
2. `suggestion`, `tests/routes/b1-game.test.tsx:172`: the test "no label for other kinds" still passes when the label is shown again, because the page then shows the key `pages.deck.pos.other`, and the test looks for "Other". The type check does catch it, so the risk is small. Fix: also check that no element has the id that ends in `pos`, or match without upper and lower case.

## Checked

- **Loading:** no file that `/b1` loads at the start has a card sentence, in both languages. Of all prerendered pages, only the 24 pages of decks, the mixed deck, and the game have one. In Chromium, the cards come after the page works, and a mixed session then starts even without a connection.
- **Hydration:** the prefetch waits for `isReady`, which is false in the HTML and at hydration. No message in the console. Two tests and the build fail without it.
- **`check-build.ts`:** sound. It failed when I put the cards back into the start of `/b1`. It also fails if it finds no cards in the mixed deck, so a new form of the build output does not make it pass silently. It does not depend on file names, only on the folder `/assets/`.
- **`FACTS.decks`:** no leftovers of `cardIds`, `deckTitles`, or `gameCard`.
- **`isDayDone`:** the same rule as the box of today, the home page, and the report, over all decks. A new user is not done. The word game does not touch it. With the old rule, 4 tests fail. "My progress" counts words and days and does not use the goal.
- **Game:** the round is still there after going back. After a reload, the start page shows, as decided in D61: the round lives in memory only.
- **Saved data, events:** no change in `src/progress`, `src/analytics`, or the tracking plan. `word_game_completed` still sends ids.
- **Lessons:** saved by slug, so finished ones stay finished. The test with the old 20 uses a fixed list.
- **Tests with numbers from the content:** they still prove something. `daily-goal.test.tsx` keeps its fixed 9 decks, `game.test.ts` checks the reason for every word left out.
- **Label "other":** gone from both languages and both screens. The test for flashcards fails if it comes back.
- **Texts:** no hard-coded UI text, no em dashes.
- **Gates:** the build ran in a copy and passes. Lint, content, and the full tests were not run again. Six deliberate breaks: five fail a test, the other is finding 2.

Not tried: a real phone, Safari, a slow connection. `PICTURES` has five decks that do not exist yet, as D67 allows.

# Round 2

**Verdict: APPROVE**

Only the changes since round 1. Both suggestions of round 1 are done. No must-fix.

## Optional

1. `suggestion`, `src/components/flashcard-start.tsx:66`: `done === total` is a second way to say `isDayDone` from `selection.ts`, and the local constant has the same name. Fix: `todayBar(...).done > 0 && isDayDone(ALL_CARDS, progress, today)`. The result is the same today.

## Checked

- **Loading, in Chromium with the next pages held back:** only the tapped tile or button shows "Yükleniyor…". Start, then a deck, then another deck: it moves along. Then the menu: none shows it, and none after going back. The word game shows it on its own button.
- **Leaving after Start:** the button then says "Devam et". That is right, because the session has started. The start event is still sent only once.
- **Accessible name:** "İş hayatı Yükleniyor…" for the tile, and only "Yükleniyor…" or "Başla" for the button. The hidden second text is not part of the name. The button keeps its size (299 x 48 px at 375 px width).
- **The two texts:** "Bugünkü kartların tamam!" shows when nothing is left in all decks and a card was rated today, or the goal was reached. "Bugünlük bu kadar" stays on a deck page if other decks have cards left, and on a deck page or the mixed deck if nothing was rated today.
- **Complexity:** `wasRunning` is needed. Without it, the text and the size of the button change while the page loads.
- **Loading in advance:** the links are still not in the HTML. The build check passes in my copy.
- **D67:** the sentences now fit the code.
- **Six deliberate breaks** in these files: each fails at least one test.

Build in my own copy only, and the tests of the B1 pages and the daily goal. Not tried: a real phone, Safari, a screen reader.
