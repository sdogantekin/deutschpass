# M2c-05 content verification: the word marked in the example

## Round 1

Verdict: `APPROVE`

All 360 marks were read, not a sample. No mark has to change.

### Checked

- **Nothing else changed:** by script, all 9 decks without `exampleMarked` are identical to git HEAD (every field, every status, the order of the cards). All 360 cards have the field, and without the brackets it is exactly `exampleDe`. Every status is still `draft`.
- **Right word, right role:** all 360 sentences read with `de`, `pos`, `plural`, and `forms`. By script: no marked word stands a second time, unmarked, in its sentence; no mark on a single word is wider than one word; no mark contains "sich", a helper verb, or an article, except behoerden-009 (see below).
- **Inflected and separated forms:** the script accepts at least one wrong word on exactly 39 cards. I read these again one by one, all are right:
  - Separated verbs, both parts marked: gesundheit-004 (tut, weh), gesundheit-029 (ruh, aus), einkaufen-016 (gebe, aus), einkaufen-024 (Such, aus), wohnen-005 (ziehen, um).
  - Small words in another role are not marked: "vor" in freizeit-039, "auf" in alltag-020.
  - "zu" inside the verb belongs to the mark (gesundheit-017, "einzunehmen"), a separate "zu" does not (behoerden-007).
- **Gates:** `npm run validate:content` passes. `tests/scripts/validate-decks.test.ts` passes with the new fixture. Lint, build, and the full test run were not run, because another agent is still changing the code.

### Consistency of the phrases

The rule is the same everywhere: the fixed words are marked, words that change with the speaker or the situation are not. This also helps learners most, because they see which words belong together.

| Card | Marked | Judgment |
|---|---|---|
| arbeit-016, freizeit-013 | [habe] ... [frei], [Hast] ... [Lust] | Right. "haben" is part of the phrase here, not a helper verb. |
| alltag-031 | [Mach] dir keine [Sorgen] | Right. "dir" is the reflexive word, "keine" is not part of the phrase. |
| alltag-008 | [Sag] mir bitte [Bescheid] | Right. |
| bildung-019 | [schließt] ... seine [Ausbildung] ... [ab] | Right. "seine" stands in place of "eine" and is not fixed. |
| behoerden-009 | [einen Termin vereinbaren] | Keep. The article is marked only here, but the mark is the front of the card word for word, and the validation requires it. |
| gesundheit-013 | [Gute Besserung!] | Keep. The "!" is part of `de`. |

### Validation, tried in a copy

- **Caught:** missing field, no mark, open bracket, part of a word, space at the edge, changed text, wrong word next to a literal one ("vor" in freizeit-039, "mich" in alltag-024).
- **Every other single word of every sentence marked instead of the right one:** 2,687 wrong marks, 2,396 caught (89%). The other 291 are all on the 39 cards above.
- **Not caught, as D44 expects:** too wide marks ("[meinem Alltag]"), and wrong marks on inflected forms.
- **Not caught, not named in D44:** half of a separated verb (only "[weh]" in gesundheit-004).

### Optional, not blocking

1. Compare without upper and lower case in `knownForms`/`positionsOf`. Then the words at the start of a sentence are protected too: alltag-011, alltag-018, alltag-034.
2. D44 says about 60 cards need reading. It is 39.

### Not verified

- How the marks look on the screen (`FlashcardView`), because that part is still in progress.
- No native speaker has read the marks.
