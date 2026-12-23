# M1-03 code review (round 1)

Verdict: `APPROVE`

No blocking findings. Every acceptance criterion is met, and the code follows D18 to D20.

## Checked

Run in a copy outside the repo, on Node 26.15.1, without the M1-04 parser files:

- `lint`, `test` (207 tests) and `build` exit 0. `validate:content` exits 1 with "content/citizenship/questions.json is missing", as expected until M1-04 and M1-05.
- **Broken data:** 1120 cases, each replacing one field of a fully translated general or state question with a wrong value (null, wrong type, empty, out of range and so on). None throws. The only accepted cases are valid values: another non-empty text, `correctIndex` 0, or no `topic` (and no `state` on a general question).
- **Tests:** 50 breaking changes to the two scripts, one at a time. The tests notice 47. One of the other three does not change behavior; the other two are findings 1 and 2.
- **Rules:** `Question` matches requirements 4.2, `question.ts` imports nothing, and state codes, ids and file order follow D19. `imageAlt` follows D20. Status `none` allows no translations. The em dash check covers only TR and EN, so official German text is not affected.
- **Messages:** each names the question id, or the index if there is no id, and the field.
- **Scope:** `tsconfig.json`, the npm script and the CI step are as D18 describes. The removed README sentence was outdated. Fixtures contain only invented text.
- **Simplicity:** the validator has 214 lines, in small functions with one job each. I found nothing worth removing.

## Findings

1. `suggestion`: `tests/scripts/validate-questions.test.ts`, "counts". No test has too many questions for a state: changing `count !== STATE_COUNT` to `count < STATE_COUNT` goes unnoticed. The risk is low, because an 11th question also fails the number or duplicate id check. Fix: add a case with a repeated state question, like the one for general questions.
2. `suggestion`: `scripts/validate-questions.ts`, `validateQuestions`. No test covers the `isText(question.id)` guard in the duplicate check. Without it, two questions with no id would also be reported as "id is used twice". Fix: add a test with two questions without an id.
