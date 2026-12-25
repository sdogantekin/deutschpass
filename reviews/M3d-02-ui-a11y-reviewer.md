# M3d-02: UI and accessibility review of the new card screen, round 1

**Verdict: APPROVE**

## How reviewed
Production build of the uncommitted work, Playwright (Chromium).

- The back of all 360 cards measured: TR at 320 x 568, 375 x 629, 390 x 700 and sideways 812 x 330; EN at 320 x 568 and 375 x 629.
- Nine cards of all kinds, among them the longest, also in dark, forced colors, EN 768 px, and with 20 and 32 px browser text. Not every mode at every size. A selection of the screenshots looked at.
- The turn frame by frame, quick taps and keys, a whole session with report and practice round.

## Results
- **Equal buttons:** exactly the same width and height everywhere, no text cut: 67.5 x 52 (320), 81 x 52 (375), 85 x 52 (390), 180 x 52 px (768). With large text 2 x 2, also equal. Practice round: two equal ones.
- **iPhone size (375 x 629):** 353 of 360 cards fit without any scrolling. The other 7 scroll by at most 31 px on their own; word, meaning and both examples are then all in view. At 390 x 700 nothing scrolls.
- **320 x 568 and sideways:** almost every card scrolls, by up to 160 px. Word, last line and buttons are in view on every card.
- **Two examples:** calm, not a wall of text. German is dark with the word in bold, the translation small and grey, with clear space between the pairs. They fill the empty space the human saw. At 320 px the card is full, but still in order.
- **Präteritum / Perfekt:** two aligned lines, read at a glance, also "hat sich angemeldet".
- **"Bildin mi?":** reads at once. "Hayır" and "Evet" answer the question; "Zor" and "Kolay" are clear from their place in the row and the colors.
- **The turn:** 0.3 s, no mirrored or empty text at the end, no sideways scrolling, off with reduced motion. A second tap up to 350 ms after "Cevabı göster" rates nothing; after 500 ms it counts. Rating by key during the turn works, and nothing stays behind, also when leaving the page.
- **200% text:** all usable; the page scrolls to the meaning, the rest by hand.
- **axe:** nothing, in dark and forced colors too. Contrast looks fine.

## Findings
No blocking findings.

1. `suggestion`, worth doing now: `flashcard-view.tsx`, screen reader. The focus goes to the meaning, but Präteritum and Perfekt now stand above it and are not on the front. A screen reader user does not hear them and does not know that they are there. Fix: give the block with the forms an `id` and the `h3` with the meaning an `aria-describedby` to it. Then the meaning is read first, the forms after it.
2. `suggestion`, worth doing now: EN `report.again`. "Not yet" was the word of the old button. Next to "No" on the card and "Knew it" in the report, "Didn't know" fits better. TR "Bildim, Zor, Bilemedim" fits the new question well.

## Not tested
Real iPhone and Safari (above all, how smooth the turn is), Firefox, a real screen reader.
