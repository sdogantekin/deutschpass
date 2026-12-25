# M3f-07 lower menu: UI and accessibility review, round 1

**Verdict: CHANGES_REQUESTED.** One small must-fix. The design itself is good: keep it.

## How I reviewed

Own copy and own build with the current `src` and the committed content, in Chromium, with screenshots, measurements, axe and keyboard. 320, 360, 375, 390 and 430 px in TR and EN, themes mixed; text size 16, 18, 20, 24 and 32 px; all 18 pages at TR 375, EN 320 dark, TR 430 with 20 px text, TR sideways (812 x 330) and TR 1280.

Not tested: a real iPhone or Safari, Android fonts, Firefox, a real screen reader.

## Must-fix

1. **`menu.tsx`, names overlap with more letter spacing (WCAG 1.4.12, level AA).** With the spacing of the guideline, "Ana sayfa" and "Vatandaşlık testi" lie on top of each other: by 13 px at 320, 11 at 360, 7 at 375, 3 at 390. "Vatandaşlık testi" also runs into "Almanca" up to 375 px. In EN only "Citizenship test" and "German" touch, at 320. Cause: `whitespace-nowrap`. The old menu broke into two lines.
   Fix, tried in my copy: at the bottom, let the name wrap, but give it a maximum width, `max-w-[calc(25vw+1rem)]`, on the inner `<span>` in place of `whitespace-nowrap` on the link. With normal text nothing changes (one line, 53 px, at all widths). With the wider spacing only the long name takes two lines, nothing overlaps, and the menu grows to about 73 px for these users only. It also protects against a phone font that is wider than expected.

## Optional

1. **320 px, Turkish:** the gap between "Ana sayfa" and "Vatandaşlık testi" is 7 px. Readable, but the tightest place. Few phones are this narrow, so I would leave it.

## Answers to the questions

- **Calm and even?** Yes. The four icons stand at exactly equal distances, and that is what the eye follows. The gaps between the names differ (14, 17 and 38 px at 375 in TR), but it does not look uneven or crowded from 360 px on.
- **Height:** 53 px instead of 73, so about 20 px more content on every page.
- **Hit areas:** a tap on any name opens the right page. Only the last 3 to 4 px of "Vatandaşlık testi" belong to "Almanca" at 375 px, too little to matter. At 375 px, "Ana sayfa" loses about 10 px of empty space to its neighbor and keeps 84 x 52 px.
- **Focus ring:** clear, around icon and name, and does not cross another name. The line of the current tab stays visible above it.
- **Larger text:** 18 px at 375 and 20 px at 430 keep the bottom menu without overlap. From 20 px at 375, and at 320 from 18 px, the menu moves into the header, 2 x 2, all names complete.
- **Safe area (simulated, 34 px):** the tabs end above the home line.
- **Hidden content:** none. The last footer link ends 23 px or more above the menu, and keyboard focus is never covered.
- **Sideways and desktop:** in one row in the header as before; sideways, the measurements are identical to the last build.
- Axe is clean in both themes, no sideways scrolling.

## A better solution?

I do not see one. A shorter name brings back the old misunderstanding, icons alone are hard to guess, tabs of unequal width look uneven, and a menu that hides while scrolling moves and is harder to find. This one keeps the full name and gives the height back.

# Round 2

**Verdict: APPROVE.** The must-fix is solved. No must-fix on the new content screens.

Own copy and own build of the current work. Three lesson files (`genitiv`, `imperativ`, `reflexive-verben`) changed again while I looked, so their last wording was not on my screen.

## Menu

- **Letter spacing (WCAG 1.4.12):** no overlap at 320, 360, 375, 390 and 430 px, in TR and EN. The long name takes two lines, and the smallest gap is 6 px (320, TR).
- **Normal text:** one line and 53 px at all these widths, also without overlap at 18 px text (375) and 20 px text (400, 430).
- **Taps:** every point along all four names opens its own page at 320, 375 and 390 px. The last pixels of "Vatandaşlık testi" no longer belong to "Almanca".
- **End of the page:** the last footer link ends 23 px or more above the menu, on five pages at 320, 375 and 430 px.
- **Heading "İsimler, sıfatlar, edatlar" / "Nouns, adjectives, prepositions":** one line on a phone, and fits the five lessons under it.

## New content screens

**Optional**

1. **Endings break after their hyphen (worth doing).** On `/b1/lessons` in TR, the text of "Wortbildung" ends a line with "-" and starts the next one with "ung", at 375, 390 and 393 px, so on most iPhones. At 430 px the same happens to "-heit". Also "-mesi" in `lassen-und-brauchen` (TR, 390 and 393 px), "-e" in `faelle-und-pronomen` (TR, 430 px) and "-able" in `wortbildung` (EN, 360 px). Fix: a hyphen that does not break (U+2011) in front of an ending in the texts, or one rule in the component that shows them.

**Checked and good**

- **All 200 new cards**, front and back, at TR 375 x 629 and EN 320 x 568 (`essen` and `gesellschaft` also TR 320): nothing sticks out or is cut. At 375 px every card fits without scrolling. At 320 x 568 many backs scroll a little (at most 88 px), and the whole answer ends above the buttons. Only "einen Tisch reservieren" and "die Gleichberechtigung" need two lines on the front, at 320.
- **Five new lessons:** all tables fit at 320, 375 and 1280 px without sideways scrolling. Axe is clean.
- **All 25 exercises** solved at TR 320 x 568 and EN 375 x 629: right answers accepted, focus goes to the result, nothing cut.
- **`/b1` with 15 decks:** calm, and the names fit. On desktop the grid is full (5 rows of 3); on a phone "Toplum ve siyaset" stands alone in the last row, which looks normal.
- **`/b1/lessons` with 26 lessons:** clear through the five groups. "Fiiller ve zamanlar" is the longest with 10, still easy to scan.

Not tested: a real iPhone or Safari, Android fonts, Firefox, a real screen reader.
