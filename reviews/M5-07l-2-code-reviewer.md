# M5-07l, second part (all 600 cards), code review, round 1

Verdict: `APPROVE`

Uncommitted changes against 44f3e87. No blocking findings.

1. suggestion, `mobile/tests/audio.test.tsx`, "no speaker on a card without a recording": `missing.clear()` is the last line, so it is skipped when the test fails. The next tests use the same card and would fail too, which hides the cause. Nothing can pass by mistake, and other test files are not touched. Put it in an `afterEach`.
2. suggestion, `scripts/make-audio.ts`: the token is fetched once per kind. In a run longer than its life the calls get 401 and the run stops with an error. Nothing is lost or paid twice, the next run goes on from there. Fine for this size; fetching it again at 401 would be needed only for longer runs.

## Checked

- Waiting ends: at most 10 tries with 20 seconds between them for one recording, then an error. Only 429 is tried again. The index is written after each file, so finished ones are not paid again.
- Silence: no usable volume gives an error before the file gets its name. Tried with a silent sound.
- Files: 1800 entries and 1800 files for cards, 2 and 2 for texts, the same names, each with a length. No other files are left. The validator confirms that texts and voices fit the cards.
- No token, key, or project id in the scripts, index files, recordings, docs, or tests (searched for the project id set on this Mac too).

Run, all pass: 51 mobile tests (3 files), 9 script tests, `tsc` for both, ESLint on the changed files, `validate:content`, `npm run audio -- --dry` (0 to make). Not run: full suites, `bundle`, Google, a phone. I did not listen to the recordings.
