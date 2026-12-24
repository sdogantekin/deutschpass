# M3-10: code review of the capital letter and the comma in "build the sentence", round 1

Verdict: `APPROVE`, no findings that need a change.

- **Rule (D54):** met. The part in first place gets its capital letter as soon as it is placed, and the comma comes and goes with its right neighbour. The words to choose from stay small. There is no note.
- **The answer** is still checked and saved without the shown letters and commas. A test notices if that changes.
- **After "Check"**, the sentence stays as the user saw it, also a wrong one.
- **Nothing moves** when a comma appears: no placed part changed its place or width in Chromium.
- **Simplicity:** one small pure helper and one small component.
- **D59:** nothing in this change uses the old name. The new name comes with M3-08.

## All `build` exercises in `content/b1/tips` (11 exercises, 22 right orders)

- For every right order, the sentence built by the user is exactly the same as the finished one shown below it. No right order looks odd.
- In a wrong order, a comma can stand in an odd place, because it only looks at two neighbours. The most is two commas, for example "Der Bus ein Taxi ich nicht kommt, nehme, wenn" (`satzbau-5`). This follows from the rule, and the sentence is wrong anyway.
- **For writers:** two neighbours that have a comma in one right order and none in another would show a wrong comma. No exercise has this today.

## Checked

In a copy outside the repository: lint, `validate:content`, build, and 1618 tests pass. 6 of 7 deliberate breaks were noticed. The seventh is only the width of the comma, which the tests cannot see.
