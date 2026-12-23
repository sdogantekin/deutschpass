# M2-11 QA report

Verdict: `APPROVE`. Written by `qa-tester`.

No blocking bugs. 34 new tests, 1073 in total. All four gates pass, run at the same time and with the M2-09 commit (80477e6) included.

## Coverage

"Journeys" is `tests/journeys/flashcards.test.tsx` (15 tests, new), and "all decks" is `tests/journeys/all-decks.test.tsx` (18 tests, new). Both go through the real app with the real decks. `tests/journeys/cards.ts` has their shared steps. It reads the numbers on the home page, `/b1`, and `/b1/cards`, and checks that the pages agree.

| Rule or criterion | Covered by |
|---|---|
| 5.1: a rating sets the next due date | `b1/srs.test.ts`; journeys: 10 visits from October to February, not due at 23:59:59 and due at 00:00 on the day the button promised |
| 5.1: progress survives a reload | journeys: reload before the first rating, with a flipped card, and in the middle of a session |
| Limit over several decks, streak, a gap, midnight in a session, summer time | `b1/daily.test.ts`, `b1/actions.test.ts`; journeys: five weeks from 25 March, and the end of summer time |
| Progress of M1 | `progress/progress.test.ts`; journeys: the running exam goes on and is finished, study mode opens at question 1 and then remembers its place, the cards work, all old fields stay. Also an exam whose time ran out |
| Two tabs | journeys: two decks and study mode in three tabs, and the same deck twice |
| Damaged fields | journeys: `study`, `cards` (2 cases), `newCardLimit`, `cardDay`. Each falls back alone, and the old text is in the backup |
| Full storage, blocked storage, newer version | journeys: a session goes on in each case. Newer data stays untouched, also when it arrives during a session |
| All 9 decks | all decks: both sides of every card, in TR and EN, as new cards and as due cards, without a console error |
| Double tap on the link to a finished deck | `routes/b1-deck.test.tsx` (new) |
| "Präteritum" and "Perfekt" marked as German | `routes/b1-deck.test.tsx`, added to "the front of a verb" |

- `tests/fixtures/progress-v1.json` was saved by the real M1 app (commit 57ee316) with a fixed clock and seed. It is not written by hand.
- The tests name no word and no deck size, so corrections of the content do not break them. They need at least 11 cards in "arbeit"; the validation asks for 30.
- The new files also pass with the computer set to Auckland, Los Angeles, and UTC.

**Proof:** 33 deliberate breaks in a copy. All are caught, 32 of them by the new tests. The other one (a repeat saved with the chosen rating) is caught only by the older test in `routes/b1-deck.test.tsx`. One break, a migration without the new fields, was missed at first, so a check for the backup was added.

## Bugs

1. **Low:** the rating buttons can promise a wrong day after another tab has rated the same card (`src/components/flashcard-session.tsx`, `daysUntilBack`). Found with a temporary test, there is no failing test in the suite.
   - Steps: open the same new deck in two tabs and press "Start" in both. Rate the first card "Good" in tab 1. In tab 2, show the answer of the same card and press "Easy in 14 days".
   - Expected: the button says when the card really comes back.
   - Actual: the rating changes nothing, as D36 wants, so the card comes back in 3 days, not in 14. Only the text is wrong.

## Observation, not a bug

A finished session stays on its deck page until the user closes it (D35). If the tab stays open overnight, the list says "To repeat today: 1", but the deck opens with "Session finished" from yesterday. One more click on "Back to the start of this deck" leads to the due card. This is worth a look in M2-12.

## Not covered

- An old M1 tab that is still open while the new version saves. The M1 code is not in the suite. The rule for newer data is tested with version 3 instead.
- Real browsers: layout, scrolling, real double taps, how browsers limit timers in background tabs, private mode, and real storage limits (M2-12).
- Whether the words, articles, and translations are correct. That is the work of `content-verifier`.
- Export and import: nothing exists yet (M4).

## After the code review

Suggestions 1 to 4 are applied, only in `tests/journeys/`.

1. The ids of the two due cards are compared in sorted order, so the file order does not matter.
2. "undefined" and "null" are searched as whole words, and only in the text of the app around the content. Whole words alone are not enough: "Draußen sind null Grad." is valid content, and "300 pages." looked like a missing UI text.
3. `cardId()` now needs the back of the card and compares the front and the German example. So "dringend" can be an adjective and an adverb. Limit: two cards with the same front and the same example cannot be told apart, and the test then fails with a message that names both texts.
4. The comment on `setTime` says where the change of the day in an open tab is tested.

**Proof** in a copy, with changed decks that pass `validate:content`: the first two cards of "arbeit" swapped, "annulliert", "null Grad", and "300 pages." in examples of "reisen", and "dringend" as adj and adv in "alltag". All 38 journeys pass. With each old check put back, tests fail (1, 2, and 5). Four breaks in the card view (note, label, translation, plural) are still caught.

Lint and all 1076 tests pass, together with the unfinished M2-12 changes in the working folder.
