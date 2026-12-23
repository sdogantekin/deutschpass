# M2b-05 code review of the tests, round 1

Verdict: `APPROVE`. Written by `code-reviewer`.

Scope: `tests/journeys/daily-goal.test.tsx`, `tests/fixtures/progress-v2.json`, and the changes in `tests/journeys/cards.ts`. No blocking findings, but suggestion 1 is best fixed now.

The new report text ("Come back tomorrow for new cards.") and its tests came into the working tree during this review. The tests were run again with them. The change in `src` itself was not reviewed here.

## Findings

1. **suggestion, fix now**, `tests/journeys/daily-goal.test.tsx:414`: the test "from the first to the last card" works only up to 360 cards, which is exactly today's number. At 60 cards a day, card 361 needs a seventh day, and the 60 cards of the first day are due the day after. Tried: with one valid card added to "reisen", the report says "60 cards to repeat tomorrow." and the test fails. With 47 cards in each deck (allowed: 30 to 50), it fails earlier, because due cards mix with the new ones. Fix: save most cards as started and due far in the future, and walk only through the last 60 or so. That also makes the slowest test faster.
2. **suggestion**, `tests/journeys/all-decks.test.tsx:104` (older, not part of this change): a deck with more than 40 cards fails in English, because all its cards are due and one session has at most 40 (D40). Tried with 41 cards, which the validation allows. Fix: `Math.min(40, left)` for due cards.
3. **suggestion**, `tests/journeys/daily-goal.test.tsx`: three tests need exactly 9 decks ("9.1" is followed by "1.2", 99 due cards, 360 cards). A tenth deck needs no code change (D32), but makes them fail. It is a rare change, so a comment at `SORTED` is enough.
4. **suggestion**, `tests/journeys/cards.ts:38` and `:41`: the Turkish labels `due` and `keepStreak` are never checked with a real value. A missing line counts as 0 or false, and `numbers("tr")` is called only when both are expected to be 0 or false. With nonsense in either label, all tests pass. Fix: call `numbers("tr")` once on a day with due cards and a streak at risk.
5. **suggestion**, `tests/journeys/cards.ts:63`: the comment says that open tabs noticing a new day is not tested in the journeys. The end of the two-tab test now does test it: without the `visibilitychange` listener it fails. Correct the comment.

## What was checked

- **Expected numbers:** they are written as plain values and use only the deck files, `emptyProgress()`, and the list of ratings. No function for goal, due dates, selection, or report is used. The week test and the test with 99 due cards were worked out again by hand from D34 and D39 to D41, and agree.
- **34 own breaks** in goal, streak, intervals, selection, report, practice round, tabs, and migration: the new file catches 32. The other two are a box that continues a practice round, and a repeat saved with the chosen rating. Both are caught by `b1-report.test.tsx` and `b1-deck.test.tsx`. The new file catches 15 breaks that `flashcards.test.tsx` misses, so it adds real value.
- **Names:** the tests prove what their names say.
- **Gates**, run at the same time in a copy of 6d2d154 plus these tests: lint, test (1179), validate:content, and build pass. With the later changes, all 1180 tests and the type check pass.
- **Stability:** the journeys pass in 3 more time zones, 3 random orders, and in one worker without isolation. The new file passes with 4 other random seeds, and the full suite passes in random order.
- **Content edits that work:** all decks reversed, all cut to 30 cards, decks of different sizes, and two decks in another order.
- **Speed:** the new file takes about 3.5 seconds, its slowest test 1.4.
- **Helpers:** the older journeys check the same things as before. In English, only the place of the labels changed.
- **`progress-v2.json`:** the app of fa85d53 reads it without a repair and writes nothing. The boxes, due days, and the count of the day fit each other, all card ids exist, and there is no personal data. The running exam of `progress-v1.json` is gone without an attempt, as after ending it without a result. That the M2 app itself saved the file cannot be proven from the file.
