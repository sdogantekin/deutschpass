# M1-06 code review

Verdict: `APPROVE` (round 1, scripts only)

No blocking findings, three suggestions. The pictures themselves are checked by `content-verifier`.

## Checked

Run in the frozen copy with the BAMF PDF.

- **Gates:** `lint`, `test` (272 tests), `validate:content` and `build` exit 0. The full test run also passes without `.sources/`, and the new test file also passes without poppler and `cwebp` on the path.
- **Output:** two new runs give the same 43 files and the same `questions.json`, byte for byte (same machine and tool versions). Compared with M1-05, `questions.json` only has 43 new `image` lines.
- **Translations:** I gave gen-021 and gen-022 invented translations, removed `image` from gen-021, and ran the script. The only difference was the `image` line, in the right place, and the file is valid.
- **Right question:** the question text above the picture must match. No image question's text is also the end of another question's text, so the check is unambiguous.
- **Right number:** each label is copied from the page as pixels together with the picture above it, so the order in the PDF does not matter.
- **Child processes:** `execFileSync` with argument lists, no shell. The temporary folder is removed.
- **Simplicity and scope:** no new npm package, no unrelated changes. The README and `docs/sources.md` lines are correct.

| Change in my copy | Result |
|---|---|
| PDF changed by a few bytes | Stops at the checksum |
| Pages 9 and 78, or 112 and 117, swapped | Stops |
| Question text changed | Stops |
| Picture removed, or one added (page 10, page 21) | Stops |
| Label "Bild 3" or all four labels removed (page 9) | Stops |
| Heading missing, coordinates with decimals | Stops |
| Pictures in reverse order in the XML | Same result |
| `questions.json` in another format | Stops, file unchanged (the images are already written again) |
| Image names of gen-021 and gen-209 swapped in `questions.json` | **Not noticed** by `validate:content`, see finding 1 |

## Findings

1. `suggestion`: `scripts/validate-questions.ts:108`. The validation only checks that the image file exists. Swapped names, an `image` on a question without a picture, and a missing `image` all pass. The script writes the right names, but M1-07 to M1-09 edit the same file. Suggested fix: the file name without its ending must be the question id. A check against `IMAGE_QUESTION_IDS` would also find a missing `image`. This is outside the files of this task, so it could be a small follow-up before M1-08.

2. `suggestion`: `tests/scripts/question-images.test.ts`. I removed the checks in `question-images.ts` one at a time. The tests still pass without the number of pictures (line 84), the missing label (line 39), "same picture" (line 48), "not in one line" (line 51), a picture without a question (line 74), the PPM length (line 100), and "does not fit" (line 109). The most useful new cases are a second picture on a single-picture page, and a page without its label line.

3. `suggestion`: `scripts/question-images.ts:108`. `copy` checks the target but not the source. A box beyond the right edge of the page takes pixels from the next row without an error. This does not happen with the current PDF, whose checksum is fixed. Checking the box against `from.width` and `from.height` too would close it.
