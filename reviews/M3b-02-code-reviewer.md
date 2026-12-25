# M3b-02 code review, round 1

**Verdict: APPROVE**

The game follows the plan and D61. No blocking findings.

## Findings

1. `suggestion`, `src/routes/b1-game.tsx:46`: `handleGuess` reads the round of the last render, but `guessLetter` reads the store. Three key events sent by a script before one render gave three `word_game_started`. The guesses themselves stayed right. Real taps and keys are rendered one by one, so users do not cause this. Fix, if wanted: read the current round from the store in the handler, so that both use the same one.
2. `suggestion`, `tests/routes/b1-game.test.tsx:293`: the check for quick taps depends on the random word. Without `allowsQuickTaps` the test still passed in 1 of 6 runs, because the first letter of a word can open two boxes ("Antrag"). Fix: check that both keys are used, not the number of open boxes.

## Checked

- Gates in a copy of the working tree: lint, content, build, 1712 tests, all pass. The two test files of the game passed 15 more times.
- Words: 316 of 360 suit. Each can be solved with the 30 keys, on the screen and on a real keyboard. 3,000 random choices: always 5 different words, started ones first, those of the last round last.
- Letters: "ß" and "ẞ", umlauts, "ı" and "İ" are right. Umlauts do not match the plain vowel.
- Chromium at 320, 375 and 1280 px: a double tap on "Start", "Next" and "Play again" skips nothing and guesses nothing. Two quick taps on two keys both count. Keys are 44 px wide at 320 px, no sideways scrolling. No console or hydration errors.
- A letter after the end of a word changes nothing. The language switch keeps the round.
- Saved data is the same after three full rounds.
- Moved code: `new-screen-guard` behaves as before on the lesson page, `chevron` is the same markup.
- Size: 3.3 KB gzip for the page. Home and the test page preload nothing of the game.
- 15 deliberate breaks: 12 fail a test. The others are finding 2, and two safeguards that a second one already covers (the check in `nextWord`, `!isEnd` at `allowsQuickTaps`).
- Texts in `tr` and `en`, no em dashes, no new dependency, events as in the tracking plan.
