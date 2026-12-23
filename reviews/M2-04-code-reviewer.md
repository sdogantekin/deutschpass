# M2-04 code review, round 1

**Verdict: `APPROVE`**

No blocking findings. Every rule in the acceptance criteria and in D31 is enforced and has a test. There are three small suggestions.

## Suggestions

1. **suggestion**, `tests/scripts/validate-decks.test.ts:297`: the case "with another part of speech" does not test `pos`.
   - Scenario: I removed `card.pos` from the key in `scripts/validate-decks.ts:95`, and all tests passed. The verb in the test also has no article and no plural, so it differs from the noun anyway. With that break, an adjective and an adverb with the same `de` would be rejected.
   - Fix: compare two cards that differ only in `pos`, for example `adj` and `adv` with the same `de`.

2. **suggestion**, `scripts/validate-decks.ts:95`: the same word is not found if its umlauts are stored differently.
   - Scenario: "Anträge" with one character for ä, and "Anträge" with a plus a combining mark, look the same but pass as two words. Text copied from some PDFs or macOS file names has the second form.
   - Fix: in `textProblems`, report text where `text !== text.normalize("NFC")`. This also keeps such text out of the app.

3. **suggestion**, `tests/scripts/validate-decks.test.ts:248`: the check for an article in `de` and `plural` is tested only with "die Wörter".
   - Scenario: two breaks in the pattern in `scripts/validate-decks.ts:198` passed all tests: without `i` ("Der Antrag" is accepted), and without `\s` ("Dienst" and "Diebstahl" are rejected).
   - Fix: add "Der Antrag" as invalid and "Dienst" as valid.

## Questions from the brief

- **Malformed data:** never threw, in the tests and in about 2,400 generated cases with wrong types in deck and card fields.
- **Messages:** good. They name the file, the card id (or its index if the id is unusable), and the field. For duplicates they also name the first place. The index counts from 0, as in the question catalog.
- **Citizenship validation:** as strict as before. `validate-questions.ts` is unchanged, the calls are the same, and a missing or unreadable `questions.json` still fails. Existing tests were not changed, only added to.
- **Sharing `fieldsOf` and `isText`:** not worth it now. They are two tiny functions in two files, and sharing them would add a module and change a finished script. Do it if a third validator needs them, for example for the tips in M3.
- **No decks folder:** passes, as D30 decides.

## Checked

- Read against D18, D29, D30, and D31. `src/b1/card.ts` has the types from D31 and imports nothing. The README covers the steps, the noun cases, and the rule about ids that D31 asks for.
- In my own copy of the working tree (with the unfinished M2-02 changes): lint, 855 tests, `validate:content`, and build pass. The copy had no decks yet.
- 46 deliberate breaks: 39 in `validate-decks.ts`, of which 36 were noticed (the other 3 are in suggestions 1 and 3), and 7 in `validate-content.ts`, all noticed.
- Not reviewed: M2-02 and M2-05.
