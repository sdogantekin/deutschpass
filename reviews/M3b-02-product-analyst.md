# M3b-02 product analyst review (round 1)

Verdict: `APPROVE`

Scope: the two events of the word game (uncommitted on `m3b-word-game`). They match "M3b event details" in `docs/tracking-plan.md`. No code change is needed.

| Situation | Events | Checked by |
|-----------|--------|------------|
| Row on Deutsch B1, page opened, "Start" | none | repo test |
| First guessed letter of a round | 1 `word_game_started`, no properties | repo test |
| Later letters, words 1 to 4 end | none | repo test |
| Word 5 ends | 1 `word_game_completed` with the 5 card ids and the missed ones, in the order of the round | repo test |
| "Play again" | none, then a new pair of events for the new round | repo test |
| Leaving halfway and coming back, language switch in a round or on the result | none | repo test |
| Double tap on the first letter | 1 `word_game_started` | repo test |
| Held key, Ctrl, Alt, Cmd, other keys | none | repo test |
| Double tap on the letter that ends word 5 | 1 `word_game_completed` | code: `withGuess` returns null when the word is over |
| Reload in the middle of a round | none | code: the round is only in memory |

- **Where:** both calls are in `handleGuess` in `src/routes/b1-game.tsx`, outside the store. No flag was needed.
- **Personal data:** none. Letters, the number of wrong letters, and earlier progress are not sent.
- **Other events:** the game sends no `flashcard_*` event.
- **D61** fits the plan: 5 different cards, and a repeated letter changes nothing.

Optional, not blocking, for M3b-03: check that events stay the same after a second tap on the letter that ends word 5, and after a reload in the middle of a round.

Plan: both events are now `implemented`. One row of the table names the "Start" button, which now exists.

## Not covered

The tests of the game page (11) and the type check pass. I did not run the full test suite, ESLint, or `build`, and I did not test in a real browser.
