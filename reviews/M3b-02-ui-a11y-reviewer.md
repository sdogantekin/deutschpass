# M3b-02: UI and accessibility review of the word game, round 1

**Verdict: APPROVE**

## How reviewed
Production build of the uncommitted work, Playwright (Chromium), screenshots looked at. WebKit is not installed, so it was not tried.

- 8 whole rounds by simulated touch: TR 320 x 568 and 375 x 629 light, EN 320 x 568 and 375 x 629 dark, TR 375 with 200% text, TR sideways 812 x 330, EN forced colors with reduced motion, TR 1280 x 800 dark. Results 0, 3 and 5 of 5.
- 2 whole rounds without the mouse for the game itself (TR, EN, 1280 px). Umlauts were sent as key events, not from a real German keyboard.
- Words chosen for length: "Gewerkschaft", "Portemonnaie", "sich krankmelden", "kündigen" (longest meaning in both languages), "nachreichen" (longest example).

## Results
- **Clear and short.** The picture on the start screen explains the game, one sentence is enough, no notes. It looks like the rest of the app.
- **Fits the phone.** At 375 x 629 meaning, boxes and all 30 keys are visible without scrolling (keys end at 598 px or higher), also at 320 x 568 with the longest meaning (567 px). Keys are 54 x 48 and 45 x 44 px. 12 letters stay in one row at 320 px, also W and M. No sideways scrolling anywhere.
- **Sideways:** one short scroll of about 50 px, then meaning, boxes and all keys are visible together.
- **200% text:** everything can be used; boxes break into two rows, and the boxes are out of view while the lower keys are used.
- **Right and wrong** differ by check and cross, solid and dashed border, not by color alone. Very quick taps on different keys all count; a quick tap after the last letter does not skip the solution.
- **Focus:** new word, end of a word and result get the focus; a used key keeps it. The focus ring is clear.
- **Screen reader texts:** the meaning comes with "Kelime 1 / 5, Fiil, sich, 11 harf"; then "N: doğru, yeri: 1, 11" or "Q: yanlış, kalan hak: 5"; at the end "Doğru! die Gewerkschaft" or "Kelime buydu ...".
- **axe:** nothing in light and dark. In forced colors it reports contrast on texts that are readable in the screenshots; I take these as false alarms.
- Reduced motion: no animation runs. The saved data did not change in any of the 8 touch rounds.

**6 hearts:** keep them. Known from other learning apps, understood without words, and the outline shows a lost one without color. They are small and calm enough for adults.

**Row on Deutsch B1:** quiet but findable, between mini lessons and decks, 52 px high. No extra text needed.

## Findings
No blocking findings.

1. `suggestion`, worth doing now: `game-start.tsx` and `game-result.tsx`, main button. In forced colors "Start" and "Play again" have no border and look like plain text, while "Next" has one. Fix: add `border-2 border-link`, as in `MAIN_BUTTON`.
2. `suggestion`, optional: `b1-game.tsx`, real keyboard. After a click on the empty area beside the game, or after a language switch, typing does nothing until the user clicks into the game or tabs to a key. Fix for the switch: focus the meaning again when a running round appears. A listener on the whole document is not advised (D61, WCAG 2.1.4).
3. `suggestion`, optional: `letter-boxes.tsx`, screen reader text. A new word is read as "11 harf: boş, boş, boş ..." with 11 times "boş". Fix: while no letter is found, only "11 harf" / "11 letters".

## Not tested
Real iPhone and Safari (also double tap zoom and long press on keys), Firefox, a real screen reader, a real German or Turkish keyboard.
