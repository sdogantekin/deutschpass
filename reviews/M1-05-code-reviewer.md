# M1-05 code review

Verdict: `APPROVE` (round 2)

Round 1 was `CHANGES_REQUESTED`. All three findings are fixed, see the end of this file.

## Round 1

One blocking finding: a page saved under the wrong state is not noticed, and the risk is not written down. The saved pages and `questions.json` do not have this problem. The fix is small.

### Checked

Run in the frozen copy with the saved pages. I did not run the fetch script, only read it.

- **Gates:** `lint`, `test` (258 tests), `validate:content` and `build` exit 0. The tests also pass without `.sources/`, use no network, and use invented questions.
- **Output:** a new merge gives the same `questions.json`, byte for byte. Two-space JSON, one value per line, fixed order.
- **Matching:** the correct answer is found by text. In the current data, the order is the same on the site and in the PDF for all 460 correct answers, so only the tests exercise a different order. They fail if the position is used.
- **Differences:** 338 equal and 122 explained, as in `docs/sources.md`. I read the 14 in the spelling and wording groups, and they fit their reasons.
- **State pages now saved:** all are from the right state. The 10 pages of each state share one question list, the 16 lists differ, and the site's internal names on the 001 pages name the right state.
- **Fetching:** one request at a time with a pause, stops at unexpected responses, and skips saved pages. Files are renamed into place, so a stopped run leaves no half page. The requests carry no personal data.
- **Committed files:** no explanations from the site.
- **M1-04 follow-ups:** the five tests and the gen-044 group are there, and the comparison passes.

| Change in my copy | Result |
|---|---|
| Page removed | Merge stops, nothing written |
| One letter changed in the first answer, each of 460 pages | Merge stops every time |
| No mark or two marks | Page is rejected (test) |
| Any general page saved under another general number | Merge stops every time |
| by-001 and he-001 swapped | **Not noticed**, see finding 1 |
| Correct mark moved to another answer | Not noticed. The mark is the only source, so only `content-verifier` can find this |
| Image added to `questions.json` | Merge refuses to overwrite. The same check covers any translation status other than `none` |

### Findings

1. `blocking`: `scripts/test-centre.ts:103` and `scripts/fetch-test-centre.ts:109-119`. Only the page number (301 to 310) is checked, and it is the same for every state. The fetch script does not check which state the site opened. I tried every state page under every other state with the same number: 1230 of 2400 are accepted, and 522 of those give a wrong `correctIndex`. After swapping by-001 and he-001, the merge writes wrong answers and `validate:content` passes. A wrong value in `STATE_VALUES`, or a changed list on the site, would have the same effect. `docs/sources.md` does not mention it.

   Suggested fix: every saved page contains the site's question list, and the key of entry 301 is different for each state (for example 17371 for `by`, 17353 for `he`). Keep the 16 keys in a table, compare them in `addCorrectIndex` for state questions, and add a test. If the site changes its keys, the script then stops instead of guessing.

2. `suggestion`: `scripts/test-centre.ts:83`. The tests still pass if either half of the "one to one" check is removed. Add one case where a site answer fits two PDF answers, and one where two site answers fit the same PDF answer.

3. `suggestion`: `scripts/test-centre.ts:39` and `:50`. The tests also pass without the checks for exactly one page number, exactly 4 marks, and an empty answer. Three more rows in the `test.each` table would cover them.

## Round 2

Verdict: `APPROVE`

No new findings. I looked only at what changed, in a fresh copy with the saved pages.

- **Finding 1, fixed:** all 460 correct pages are accepted. All 2400 combinations of a state page under another state are rejected (before: 1230 accepted). The 16 keys match the saved pages, and the site's internal names on the 001 pages name the same states.
- **More than asked:** the merge now also checks that the question image belongs to the page number. General pages relabelled with another general number are now all rejected (before: 12 accepted).
- **Fetch script (read only, not run):** `checkPage` runs before a page or image is saved under its question id. Only `last-response.html`, which the merge does not read, is written earlier.
- **Findings 2 and 3, fixed:** I removed the checks for page number, state, image, number of marks, empty answers and "one to one", one at a time. The tests fail each time.
- **Removed half of the "one to one" check:** it was indeed redundant. An answer that fits two others also fits both under every later rule, so the last rule stops at it. The old and new versions gave the same result in 3.6 million generated cases, and no answer was left without a match.
- **`docs/sources.md`:** the state check is described correctly. The pairs with the same four answers and the voting age of 18 in the five listed states match the data. I did not check the notes on current politics and restaurant permits against outside sources.
- **Output:** `questions.json` has the SHA-256 `1f570dbe...582c`, also after a new merge.
- **Gates:** `lint`, `test` (265 tests), `validate:content` and `build` exit 0.
