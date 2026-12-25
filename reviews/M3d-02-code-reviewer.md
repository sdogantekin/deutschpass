# M3d-01 to M3d-03 code review, round 1

**Verdict: APPROVE**

The card screen, the field `second`, and its validation do what D63 asks for. No blocking findings.

## Findings

1. `suggestion`, `tests/lib/turn.test.ts:36` and `src/components/flashcard-session.tsx:75`: three breaks fail no test: the picture without `inert`, the card without `key={session.position}`, and a flip that never calls `turn`. `qa-tester` is adding `tests/journeys/card-turn.test.tsx` now, which I did not review. Fix: check there, or in `turn.test.ts`, that `inert` is set, that a flip turns the card, and that the next card is a new element.
2. `suggestion`, size, before M3f: the decks file grew from 43.6 to 64.4 KB gzip (212 KB raw). It loads on `/b1`, the decks, the mixed deck, and the game, not on home or the test pages, so nothing is wrong today. At the same size per card, 600 cards are about 107 KB and 1,000 about 180 KB. D32 says to look at the loading again if the decks grow to several times its estimate of 35 KB. Fix: plan that as a task of M3f, before the new cards.

## Checked

- Gates in a copy of the working tree: lint, content, build, 1738 tests, all pass.
- Turn in Chromium, at 375 x 629, 320 x 568, 844 x 390 and 1280 x 800:
  - The picture has the same positions and font sizes as the front. It is gone after the turn.
  - The screen reader tree has the card only once. The focus goes to the meaning at once.
  - Rating by key during the turn, six cards in a row by key, leaving the page, and the language switch leave nothing behind. With very fast keys, the old front can cover the next card for up to 150 ms, which is fine.
  - A double tap on "Show answer" shows the answer and rates nothing.
  - With reduced motion, or without `animate`, the back appears at once, without a picture.
- Safari: not tried. The code uses `animate` with `transform` and `inert`, which Safari has since 13.1 and 15.5. In an older one, `aria-hidden` still hides the picture from screen readers.
- Buttons: all four have the same width and height at each of these sizes. Keys, focus, and the double tap guard work as before.
- `forms`: the validation allows exactly one comma, followed by a space, which is what the card splits at.
- `second`: required in the type and the validation. Missing, empty, wrong type, unknown field, same sentence, and wrong marks are all tested. All 360 cards have it with exactly its three fields.
- Nothing left over: `daysUntilBack`, the time texts, "Past tense", and the practice texts are gone, in `tr` and `en`.
- 9 deliberate breaks: 6 fail a test, the others are finding 1.
