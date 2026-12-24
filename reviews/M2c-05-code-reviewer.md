# M2c-05 code review: the word marked in the example, round 1

Verdict: `APPROVE`. Written by `code-reviewer`.

No blocking findings. The change is small, follows D44, and touches only what the task needs.

## Findings

1. **suggestion**, `scripts/validate-decks.ts:275`: the comment says "also with a capital letter at its start", but `positionsOf` ignores upper and lower case everywhere. So a verb is also found in a noun with the same letters. Tried: for the verb "essen", `Das Essen ist da, er [isst].` is right, but gives the error `exampleMarked must mark "essen"`. No card has this problem today, and another example sentence avoids it. The simplest fix is to correct the comment and name this case.
2. **suggestion**, `tests/scripts/validate-decks.test.ts:399`: no test has two opening brackets and only one closing one. If the pattern allowed `[` inside a mark, `[Das [Amt] hat zu.` would pass the validation, and all tests would still pass. The code is right today. Fix: add this text to the list. Tried: it then catches the mistake.
3. **suggestion**, `docs/decisions.md`, D44 "Limit": two more things that the script accepts are not named there: half of a separated verb (`tut mir der Nacken [weh]`), and a mark that is too wide (`[Das Amt hat zu.]`). `content-verifier` found no such mark in the 360 cards. One sentence helps whoever adds cards later.

## What was checked

- **Gates**, run at the same time in a copy: lint, test (1230), validate:content, and build pass.
- **29 own breaks**, 21 in the validation and 8 in the component: 28 are caught. The other one is finding 2.
- **Validation:** all rules of D44 are there, and the messages name the mark or the missing word. Umlauts and "ß" directly before or after a mark count as letters. Quotation marks and hyphens next to a mark are allowed. Spaces at the edges are found, also ones that do not break. "sich", "hat", and "ist" are removed correctly from all `forms` in the decks.
- **Brackets on the page:** they cannot show with valid data. `exampleDe` cannot contain any, because the comparison would fail, and unpaired ones in `exampleMarked` are an error. The component itself does not repeat this check, which is fine.
- **Component:** the text of the paragraph is exactly `exampleDe`, `lang="de"` stays, and one or two marks are bold. The journey over all decks checks the text on all 360 real cards. The front shows neither the example nor a mark.
- **Content:** only lines with the new field were added. 11 cards have two marks.
- **README:** the example has valid fields and a valid mark.
