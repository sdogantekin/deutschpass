# M3d-05: UI review of the two rating buttons, round 1

**Verdict: APPROVE**

## How reviewed
Production build of the uncommitted work with the new texts ("Bilemediğin kelimeler" / "Words you didn't know"), Playwright (Chromium), screenshots looked at. Whole sessions with card, report, practice round and its end: TR 320 light, 375 dark, sideways 812 x 330; EN 320 dark, 375 light and forced colors, 768 light; 200% text at TR 375 and EN 320.

## Results
- **Clear at once:** "Bildin mi? Hayır / Evet" is a question with its two answers. The confusion of the four buttons is gone, and the practice round now works exactly the same.
- **Equal buttons:** 140 x 52 (320), 167.5 x 52 (375), 364 x 52 px (768 and sideways), 8 px apart; with 200% text 147.5 x 104 and 120 x 104 px, side by side. No text cut.
- **Thumb and wrong taps:** at the bottom edge, more than twice as wide as before, so the risk is much lower. A second tap up to 300 ms after "Cevabı göster" rates nothing; after 500 ms it counts.
- **Report:** two equal boxes, one below the other with 200% text. "Bildim, Bilemedim" / "Knew it, Didn't know" match the answers.
- **New texts:** right and better than "Zorlandığın" / "hard words", because they say exactly what the user answered. The same word runs through the box, the list, the button and the end of the round. Singular and plural in EN are right.
- **200% text:** no sideways scrolling, also in the practice round; everything can be reached.
- **Without color** the words are enough, forced colors show both borders.
- **axe:** nothing. In forced colors one contrast report on the main button of the report, readable in the screenshot, as before.

## Findings
No blocking findings. All optional.

1. `suggestion`, practice round, `practice.note`: "Bu sadece alıştırma. Kartların tekrar günleri değişmez." The repeat days are no longer shown on the buttons, so the note answers a question that nobody has, and the end of the round says it again. It takes two lines above the card. I would remove it, and at the end keep only "Bilemediğin 2 kelimeyi tekrar ettin." / "You practiced the 2 words you didn't know."
2. `suggestion`, `flashcard-summary.tsx`: on the card "Hayır" is left and "Evet" right, in the report "Bildim" is left and "Bilemedim" right. The same order in both would be calmer: put "Bilemedim" left in the report.
3. `suggestion`, report button at 320 px: "Bilemediğin 2 kelimeyi tekrar / et" leaves "et" alone on the second line. Fix: `text-balance`.

## Not tested
Real iPhone and Safari, Firefox, a real screen reader. Reach and wrong taps were judged by place and size, not with real thumbs.
