# M2-11 code review, round 1

Verdict: `APPROVE`. Written by `code-reviewer`.

No blocking findings. Suggestions 1 to 3 are small, and best done before the human starts to correct the cards: until then, some valid corrections make `npm run test` fail.

## Findings

1. **suggestion**, `tests/journeys/flashcards.test.tsx:78`: the test depends on the order of the ids in the deck file. `tab.rate("good", "good").sort()` is compared with `firstCards("arbeit", 2)`, which is in file order. D31 allows ids in any order, and file order decides which words come first, so changing that order is a normal correction. Tried: with the first two cards of "arbeit" swapped, the content is valid, but this test fails. Fix: sort both sides.
2. **suggestion**, `tests/journeys/all-decks.test.tsx:53`: `/undefined|null|.../` also matches inside German words. Tried: the example "Der Flug wurde leider annulliert." is valid content, but fails in both languages. Fix: use word limits, `/\b(undefined|null)\b|\{\{|pages\./`.
3. **suggestion**, `tests/journeys/cards.ts:80`: `cardId()` needs a front that is unique over all decks. The validation compares `de`, `pos`, `article`, and `plural`, so it allows the same front with another `pos`. Tried: "dringend" as `adj` and as `adv` is valid, but fails. Two cards with the same front are also bad for the user, so a rule in the validation may be better than a change in the test. That is a decision for the orchestrator. Until then, a comment is enough.
4. **suggestion**, `tests/journeys/cards.ts:34`: the comment on `setTime` says that open tabs notice the new time, but no journey proves it. Without the `visibilitychange` listener in `use-today.ts`, all journeys still pass, because `numbers()` changes the page and that checks the day again. The behavior itself is covered by `tests/lib/use-today.test.tsx` and `tests/routes/b1-progress.test.tsx`, so only the comment promises too much.

Because of 1 to 3, the sentence "corrections of the content do not break them" in the QA report and at the top of `all-decks.test.tsx` is not fully true yet.

## What was checked

- **Gates**, run at the same time in a copy of commit 80477e6 plus these tests: lint, test (1073), validate:content, and build pass.
- **Criteria:** every point of M2-11 and both criteria of requirements 5.1 are covered, including the two points from the M2-08 review.
- **30 own breaks**, run against the two new journey files and `b1-deck.test.tsx`: 29 are caught. The other one is finding 4, and the full suite catches it. The breaks were in intervals, due days, limit, streak, time zone, summer time, order of due cards, second tab, backup, newer data, migration, both sides of the card, and the double-click guard.
- **Stability:** the new tests pass 5 times in random order, in 4 more time zones (Auckland, Los Angeles, Kolkata, Kiritimati), and with 5 other random seeds. The journeys also pass in one worker without isolation. The full suite passes in 4 random orders. No flaky test was seen, on a busy computer.
- **Content edits that work:** all cards `reviewed`, and a deck with 10 more cards. With all decks reversed and cut to 30 cards, only finding 1 fails.
- **`progress-v1.json`:** it has the version 1 shape of commit 57ee316. The ids exist, each exam has 33 different questions, and the score of 22 and the saved results agree with the catalog. No personal data. That the M1 app itself saved it was not repeated.
- **Repetition:** some rules are also in unit tests, but here they are checked through the real pages. No test needs to go.
