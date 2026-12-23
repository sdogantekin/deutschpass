# M1-07 code review

Verdict: `APPROVE` (round 1, script only)

No blocking findings, four suggestions. Finding 1 should be fixed before M1-08. The translations themselves are checked by `content-verifier`.

## Checked

Run in a copy of the project, with invented batches.

- **Gates:** `lint`, `test` (293 tests), `validate:content` and `build` exit 0.
- **Pilot result:** compared with the last commit, 30 questions changed. In all 460, everything except the translation fields and `translationStatus` is the same.
- **All 460 questions in one invented batch:** the German text, `correctIndex`, `image` and the order are unchanged, and the file is valid.
- **Output:** the order of the batch does not matter, and a second merge gives the same file byte for byte. Questions outside the batch are not touched.
- **Simplicity and scope:** pure logic apart from the file access, no new package. The README line is correct.

| Batch or change in my copy | Result |
|---|---|
| Unknown id, no id, same id twice | Stops, file unchanged |
| 3 or 5 answers, a missing part or language, empty text | Stops, file unchanged |
| `de`, `correctIndex`, `image` or `translationStatus` in the batch | Stops, file unchanged |
| Reviewed question after a good one in the same batch | Stops, file unchanged |
| Em dash, or a space at the end of a text | Stops in the validation, file unchanged |
| Broken JSON, not a list, `null` as an entry | Stops, file unchanged (the last two with a raw `TypeError`) |
| New optional field on a question | **Lost without an error**, see finding 1 |
| Two answers with the same translation | **Accepted**, see finding 4 |

## Findings

1. `suggestion`, fix before M1-08: `scripts/translations.ts:38`. The question is rebuilt from a fixed list of fields. I added an optional field to `Question` and to the validation, and merged: the field was gone, with exit code 0 and no error from `tsc`, `lint` or the validation. A new required field does fail in `tsc`. No such field exists today, so nothing is lost now. Suggested fix, tried in my copy with the same output for all 460 questions: keep the object in `translated`, and before returning it:

   ```ts
   const lost = Object.keys(question).filter((field) => !(field in translated));
   if (lost.length > 0) throw new Error(`${id}: would lose ${lost.join(", ")}`);
   ```

2. `suggestion`: `tests/scripts/translations.test.ts`. I made 18 breaking changes to `translations.ts`, one at a time, and 14 were caught. The tests still pass when `state` or `topic` is dropped (lines 41 and 43), and without the check for non-text values (line 24) or for a list of answers (line 35). A lost `state` would be stopped by the validation, a lost `topic` by nothing. A state question with a `topic` as a third test question would cover both.

3. `suggestion`: `scripts/merge-translations.ts:32`. A draft is replaced without a stop, and only the number is printed. The 20 general pilot questions are also part of the 300 in M1-08, so a batch that contains them would undo corrections made after the human's check. Printing the ids of the replaced drafts would make this visible.

4. `suggestion`: `scripts/validate-questions.ts`. The validation reports repeated German answers, but not two answers with the same translation, which would make a question impossible to answer in that language. None of the 30 pilot questions has this. A check there would help with 430 more questions. The file is outside this task, so it could be a small follow-up.

## Round 2

Verdict: `APPROVE` (script only)

All four suggestions are fixed. No blocking findings, one note for M1-08.

- **Gates:** `lint`, `test` (301 tests), `validate:content` and `build` exit 0 in a fresh copy.
- **Pilot data:** still 30 changed questions, and nothing except the translation fields and `translationStatus` differs from the last commit.
- **Finding 1, lost fields:** a question with an extra field now stops the merge with "would lose ...".
- **Finding 2, tests:** I made 12 breaking changes to `translations.ts` and the new validator check, one at a time. All were caught, including the four that passed in round 1.
- **Finding 3, drafts:** a batch with a question that already has a draft stops and names the ids. With `--replace` it is merged, and a repeated merge gives the same file.
- **Finding 4, repeated translations:** the merge and `validate:content` stop at two equal answers in TR or EN.
- **Reviewed content:** stops with and without `--replace`, also when good questions come first in the batch.
- **Nothing written:** the file was unchanged after every stopped merge, including a bad batch with `--replace`, no file name, and a misspelled option.

### Can the check for repeated translations block a good translation?

It gives no false alarm on the 30 pilot questions. For the other 430, I compared the similar German answers by program and read the lists of short answers. An error is right: the German answers always differ, and two equal options would look like a mistake to the learner. Different wording is possible in the cases I found, but two need care.

1. `suggestion`, for the translator in M1-08, no code change:
   - gen-116: "aktive Wahlkampagne" and "aktiver Wahlkampf" can both become "active election campaign" and "aktif seçim kampanyası".
   - gen-038: "Staatenverbund" and "Staatenbund" can both become "confederation" and "konfederasyon".

   Choose different words, or add the German word in brackets. Do not weaken the check.
