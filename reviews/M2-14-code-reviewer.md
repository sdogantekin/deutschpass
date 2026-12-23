# M2-14 code review, round 1

**Verdict: `APPROVE`**

No blocking findings. The field, the validation, the card, and the README follow D37, and each rule has a test. Every changed line belongs to the task.

## Suggestions

1. **suggestion**, `README.md:67`: "A noun for a person with the article `der` also has `feminine`" has no exception.
   - Scenario: "der Mensch" or "der Gast" has no feminine form in normal use. Someone who follows the sentence would add an unusual one ("Gästin"). M2-10 may meet such words now.
   - Fix: add "if a common feminine form exists".

2. **suggestion**, `docs/decisions.md` (D37, for the orchestrator): "Its plural is not shown, because it always ends in '-innen'" is not true for "die Angestellte" (plural "die Angestellten"), which D37 names itself.
   - Not showing the plural is still fine, because it is the same as the masculine one there. Only the reason needs a correction.

## Checked

- **Rules:** `feminine` is allowed only on nouns with "der", without an article, and with the same text checks as other fields. A card of its own for the feminine form is found in one deck, in both orders, and across decks. "der Angestellte" with the same form passes, and does not report itself.
- **Card:** behoerden-032 is right ("Sachbearbeiterin"), and it is the only noun for a person in the deck.
- **M2-04 fixes (337f82a):** all three are in. The three breaks that were missed then are now noticed, and text that is not in NFC is reported.
- **Deliberate breaks:** 15 in my own copy, 14 noticed. The other one skipped the feminine check for every card after the first 30, so only for later decks. It is contrived, and I do not ask for a test.
- **Gates:** lint, 951 tests, `validate:content`, and build pass in my copy, which includes the unfinished M2-06 files and only the Behörden deck.
- **Not reviewed:** M2-06 and M2-10.
