# M3c-01: UI and accessibility review of the quick fixes, round 1

**Verdict: CHANGES_REQUESTED** (one blocking point, only with larger text; everything else is good)

## How reviewed
Production build of the uncommitted work, Playwright (Chromium), screenshots looked at. Start of a deck, new and due cards, repeat, report, practice round, Deutsch B1 and home at TR 320, 375, 390, 1280 px and EN 320, 375, 768 px; light and dark; 200% text (TR 375); forced colors (EN 375). Then page widths of the start screens, a card, Deutsch B1 and the game with a browser text size of 20, 24 and 32 px (TR, 320 and 375 px).

## Blocking
1. **`game-box.tsx` / `game-picture.tsx`: with larger text, Deutsch B1 scrolls sideways.** The picture cannot shrink, so it widens the grid column and with it all three boxes, also "Karışık deste" and "Mini dersler". Buttons and boxes run out of the screen.

   | Browser text size | Page width at 320 px | at 375 px |
   |---|---|---|
   | 16 px (normal) | 320 | 375 |
   | 18 px | 341 | 375 |
   | 20 px | 379 | 379 |
   | 24 px | 453 | 453 |
   | 32 px (200%) | 602 | 602 |

   Fix: the picture is decoration, so show it only where it fits. Make the box a container (`@container`) and give the dark box `hidden @min-[15.2rem]:block`. Tried with injected CSS on `/b1`: no sideways scrolling at 18 to 32 px, apart from the known 4 px of the header at 320 px with 200%; the picture stays at normal size, also at 320 px. Shrinking the tiles instead looks bad: the letters no longer fit.

   The start of the game has the same picture and is too wide with 200% text (398 px at 375, 370 px at 320). Hide it there in the same way (not tried). **Correction:** in M3b-02 I wrote "no sideways scrolling anywhere". That was wrong for this screen; my measurement missed it on the simulated phone.

## Results
- **Four buttons in one row:** the order from "Bilemedim" to "Kolay" is clear at once. No text is cut.

  | | Smallest button | Gap |
  |---|---|---|
  | 320 px TR / EN | 62 x 52 / 68 x 52 px | 6 px |
  | 375 px TR / EN | 77 x 56 / 81 x 56 px | 6 px |
  | 390 px TR | 82 x 56 px | 6 px |
  | 768 px EN | 180 x 56 px | 6 px |

  Large enough for a thumb. With 200% text they become 2 x 2, in the same order. In forced colors each has a border.
- **Wrong taps:** a second tap on "Cevabı göster" up to 320 ms later rates nothing; after 450 ms it counts. A rating cannot be undone, as before.
- **Screen reader texts:** group "Anlamını bildin mi?", buttons "Bilemedim birazdan tekrar", "Zor yarın tekrar", "Bildim 3 gün sonra tekrar". The short form is not read twice. Space and 1 to 4 still work without the note.
- **Start of a deck:** title, one sentence, one button. Calm and clear, nothing is missed.
- **Report and practice round:** same words as on the buttons, fits everywhere.
- **Home:** new texts fit in both languages.
- **axe:** nothing in light and dark. In forced colors one contrast report on a main button that is readable in the screenshots.

**The game box:** yes, the game now shows itself. The dark picture explains it without text, and "Karışık deste" stays first with the only filled button, so they do not compete. The order is right. On a 375 px phone the box starts at 737 px, so it is seen only after a short scroll. I would leave that until the menu of M3e.

## Suggestions
2. Worth doing now, EN `ratings.again` and `report.again`: "Forgot" does not fit a word that is seen for the first time. Use "Not yet": short, kind, and right for new and old cards. TR "Bilemedim" is good.
3. Optional, `game-box.tsx`: the yellow tiles look like buttons, but a tap on the picture does nothing. Let the whole box start the game, with "Oyna" as the only link for keyboard and screen reader.

## Not tested
Real iPhone and Safari, Firefox, a real screen reader. Wrong taps between neighbours were judged by size and gap, not with real thumbs.

# Round 2

**Verdict: APPROVE.** All three points are fixed, and the 4 px of the header too. No new findings.

New production build, Chromium. Home, Deutsch B1, start of the game, start of a deck and a card with the rating buttons, at 320 and 375 px with 16, 20 and 32 px browser text; TR in light, EN in dark. Deutsch B1 also at 768 and 1280 px (TR, light).

- **No sideways scrolling:** the page is exactly as wide as the screen in every case.
- **Picture:** always there at normal text size. It is hidden on Deutsch B1 at 20 and 32 px, and on the start of the game at 20 px (320 px wide) and at 32 px. Without it, both screens still look complete.
- **"Not yet":** on the button, fits at 320 px. In the report, the text was checked in the language file only.
- **Game box:** a click on the heading, the picture, a corner or the button opens the game. One link, "Oyna" / "Play", one tab stop, and the focus ring is around the button.
- **Header:** fits at 320 px with 32 px text; normal look unchanged.
- **axe:** nothing.

Not tested: real iPhone and Safari, Firefox, a real screen reader.
