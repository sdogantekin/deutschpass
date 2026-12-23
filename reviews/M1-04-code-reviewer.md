# M1-04 code review (round 1)

Verdict: `APPROVE`

No blocking findings. The acceptance criteria are met, and no input change I tried got past both the parser and the comparison.

## Checked

Run in the frozen copy with the real source files, on Node 26.15.1:

- **Gates:** `lint`, `test` and `build` exit 0. `validate:content` exits 1 with "content/citizenship/questions.json is missing", as expected until M1-05.
- **Output:** two new runs give the same file as the existing one, byte for byte. All 2300 texts are also found in the right order in a second extraction (`pdftotext -raw`, spaces ignored).
- **Changed input:** I changed every third line of the PDF text in six ways, one at a time (delete, repeat, change a letter, double a space, split, add a blank line). The parser stopped, or the result was unchanged, or the comparison reported it. The parser alone accepts many changed letters and some missing or repeated question lines, so `compare-ordinance.ts` is a necessary step.
- **One changed letter in the output:** reported with exit code 1, also in a question with an explained difference.
- **Exceptions:** all are listed by id, and tests cover a listed repeated number or caption that is missing. The 173 explained differences match the groups in `docs/sources.md`. I read the 21 in the spelling, wording and answer option groups in full, and checked the other groups by script plus a sample.
- **Tests:** they pass without `.sources/` and without `pdftotext`. Their text is invented. The only strings shared with the catalog are state names.
- **No typed question text:** the scripts contain labels, state names and fingerprints, but no official question.
- **Safety:** `pdftotext` runs without a shell, with fixed arguments and the PDF as input. Both source files must match their SHA-256. The HTML is only read as text. A missing `pdftotext` or a changed file stops the script.
- **Simplicity:** no new dependency. The fingerprint list is long, but it is what catches a changed letter in the 173 questions that differ. I found nothing worth removing.

## Findings

1. `suggestion`: `tests/scripts/parse-catalog.test.ts` and `ordinance.test.ts`. I made 48 breaking changes to the scripts. The tests notice 27, and the run on the real files notices 3 more. Most of the other 18 remove a stop condition that has no test. The most useful tests to add:
   - `parse-catalog.ts:94`: a second line after a listed caption. Without the `length === 1` check, that line would be dropped silently.
   - `parse-catalog.ts:75`: two spaces inside a line.
   - `parse-catalog.ts:136`: an image question whose answers are not "Bild 1" to "Bild 4".
   - `parse-catalog.ts:200`: text on a page before the first question.
   - `ordinance.ts:17`: an unknown HTML entity.

   The risk is low, because the source files are fixed by checksum.
