# M5-07g code review

Commit: `175f04e`. Verdict: **APPROVE**. No finding.

## Checked

- **Home:** no links and no note, for new and returning users.
- **Note:** still on the tab of the citizenship test, at the end as before, and on About. That it left Home is the decision of the human (D80).
- **Shared rows:** `rows.tsx` took over the box, the row, the icon with text, and their sizes from `section-box.tsx`. The boxes on Home keep the same values and the same structure, so by the code they look as before.
- **Rating:** both links still end the good moment before they open anything. The window never opens on My progress, and after recommending the app it does not come on Home either (test).
- **iPhone without an Apple id:** "Rate the app" is missing, and "Recommend to a friend" stands alone, without a line above it (test for the links).
- **New user:** the links stand outside the part that depends on progress, so all are there from the start.
- **Double taps:** `Row` still goes through `firstTap`.
- **Left over:** nothing unused in the changed files. No text, package, or site file changed.

Run: 135 tests in `mobile/` (8 files concerned), tsc, ESLint pass. Not run: other tests, bundle, site gates. Nothing seen on a phone or simulator.
