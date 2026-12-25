# M3e: UI and accessibility review, round 1

**Verdict: APPROVE.** Nothing must be fixed. Points 1 to 3 are worth doing before the upload.

## How I reviewed

Own production build of the uncommitted work, in Chromium, with screenshots, measurements and axe. After the pause I rebuilt it with the new confetti rule; it was identical to the project's `src` and `content` at the end. The page sweep and the progress states were measured before that small change, the celebrations and cards after it.

- 18 pages each at: TR 375, EN 320 dark, TR 768, EN 1280 dark, TR sideways (812 x 330), TR 375 and EN 320 with 200% text, EN 375 forced colors. Not every combination of width, language and theme.
- Page "İlerlemem" in 9 states, each at TR 375, EN 320 dark, EN 1280.

Not tested: a real iPhone or Safari (safe areas were simulated), Firefox, a real screen reader.

## Must-fix

None.

## Optional

### M3e-01 menu

1. **Header, phone sideways, Turkish (worth doing).** With the side insets of an iPhone 12 mini (812 wide, 44 or 50 px each side) the header does not fit in one row. "TR | EN" drops to a second row at the left, and the header is 105 px instead of 61 px high, on a screen of about 330 px. English fits, and so do wider iPhones. Everything still works. Fix: on low screens leave out the menu icons or make the gaps smaller.
2. **Language switcher, forced colors.** TR and EN look the same, because the transparent border becomes visible on both. Fix: mark the current one, for example with `forced-color-adjust-none`, `Highlight` and `HighlightText`.
3. **Language switcher, polish.** The line between TR and EN is 44 px high, much taller than the chip. A line as high as the chip looks calmer.

### M3e-02 progress

1. **`practice-days.tsx` (worth doing).** "Son 4 hafta / 17 gün" does not say what was counted. Only cards and mini lessons count, so somebody who practiced only for the citizenship test sees empty days. Suggested heading: "Almanca çalıştığın günler" / "Days you practiced German".
2. **`exam-chart.tsx`, forced colors.** The scores on passed bars are blank white boxes. The screen reader list is complete. Fix: `forced-color-adjust: none` on the number, keeping `HighlightText`.
3. **Button "Review 24 wrong questions", 320 px (worth doing).** It breaks into two lines aligned left, while all other buttons are centered. Fix: `text-center text-balance`.
4. **Word legend.** "Öğrenmekte olduğun: 78" is heavy next to "Öğrendiğin: 62". Shorter: "Çalıştığın: 78".

### Not from this package, probably

- Running exam, 375 px: the thick frame of a selected answer is slightly wider than the bar at the bottom, so two short red lines show beside the bar when that answer scrolls under it. Cosmetic.

## What is good

**Menu**
- Shown and hidden exactly as in D65. Four equal tabs: 94 x 72 px at 375, 80 x 72 at 320.
- Nothing is hidden behind the bar: the last footer link ends at least 23 px above it, and keyboard focus is never covered.
- The way out without a menu is clear: arrow or breadcrumb, in the exam also "Sınavı iptal et". The header keeps its height, so nothing jumps.
- Safe areas: tabs and rating buttons stay above the home line, and content clears the camera side.
- 200% text: the menu moves into the header as 2 x 2 and scrolls away.
- "TR | EN": an English speaker sees "EN" at once. Targets are 44 x 44, names are "TR Türkçe" and "EN English".
- No sideways scrolling on any page, axe clean in light and dark, no console errors.

**Progress and B1 page**
- Understood at a glance in all 9 states. The pass line is clear, passed bars are filled and failed ones outlined, so not only color. Very low scores have the number above the bar. A new user gets one sentence and two buttons. The amount of text is right.
- The 9 deck colors are calm and readable in both themes, the drawings fit the topics and share one style. Tiles are equally wide; a row with a two-line name is 20 px higher.
- The gold word is easy to find in both themes and also bold.

**Celebrations**
- Short and cheerful. No sideways scrolling, and the confetti itself moves nothing on the page. Focus goes to the result.
- Reduced motion: no animation, a still line of confetti.
- New lesson rule confirmed: confetti at 3 and 5 of 5 right, none at 2 of 5.

# Round 2

**Verdict: APPROVE.** No must-fix and no new optional points.

Checked in a fresh build of the current work, in Chromium. All 18 pages again at TR 375, TR sideways (812 x 330), EN 320 dark with 200% text, and EN 375 forced colors: no sideways scrolling, nothing hidden behind the menu, no keyboard focus covered. Axe is clean, except for the contrast reports in forced colors, on texts that are readable in the screenshots.

- **Header sideways:** one row, 61 px high, in Turkish and English at 768 to 844 px, also with 44 to 50 px side insets. The names without icons look calm, and the links are 44 px high.
- **"Almanca çalıştığın günler" / "Son 4 haftada 17 gün":** now clear. No box without days, also right with only one day. In English at 320 px the heading takes two lines, which is fine.
- **"Biliyorsun / Öğreniyorsun":** short and easy to understand; both fit in one line at 375 px.
- **Outlined link buttons:** the text is centered, also in two lines at 320 px.
- **Forced colors:** the current language and the scores on passed bars are now readable.
- **Line between TR and EN:** as high as the chip, calmer.
- **Selected answer in the exam:** nothing shows beside or below the bottom bar when the answer is under it, in light and dark. The thick frame is still clear.
- **Enlarged picture and dialogs:** with simulated insets, "Kapat", the picture and the dialog stay clear of the camera side and the home line. Upright and on desktop they look right too.

Not tested: a real iPhone or Safari, Firefox, a real screen reader.
