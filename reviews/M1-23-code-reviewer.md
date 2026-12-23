# M1-23 code review

Verdict: `APPROVE`

No blocking findings.

## Checked

- **Finish guard:** `DoubleClickGuard` lets the second click through because "Next" and "Finish" are the same DOM button, so the check in `practice.tsx` is needed and not a duplicate. It matches `askToFinish` in the exam. Keyboard clicks (`detail` 0) still finish.
- **Other double clicks:** in practice, a second click that moves from an answer to the bar, or from "Finish" to the summary, lands on another control, and the guard drops it. Fast clicks on "Next" work up to the last question.
- **Test:** with the new check removed, exactly this test fails ("Practice finished" instead of "Question 2 of 2"). With it, all 16 tests in the file pass.
- **CSS (by reading):** the one-row bar is about 73px high, and `scroll-padding-bottom` is 128px, so focused elements and the feedback scroll clear of it. The bar comes after the question in the DOM, so it paints over pictures without a `z-index`. Below 30rem of screen height it is not sticky, as for the existing bars.
- **Decisions:** D17, D22, and D23 are still true. No update needed.

## Findings

1. `suggestion`, `src/components/step-buttons.tsx:5`: `px-4` became `px-1`, and nothing says why. If it keeps both buttons in one row with large text, so that the bar stays low, add that to the comment. Otherwise, restore `px-4`.

## Not checked

The layout in a real browser or on an iPhone. That is for `ui-a11y-reviewer`. I ran only the practice test file, not the full gates.
