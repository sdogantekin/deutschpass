# M3f-02 and pilot content on screen: UI and accessibility review, round 1

**Verdict: APPROVE.** Nothing must be fixed. Point 1 is worth doing before the upload.

## How I reviewed

A copy of the finished `build/client` (not rebuilt), in Chromium, with screenshots, measurements, axe and keyboard. The widths, languages and themes were a selection, not every combination. Slow connections were simulated with compressed files: 50 KB per second with 400 ms delay, and 200 KB per second with 150 ms.

Not tested: a real iPhone or Safari, Firefox, a real screen reader.

## Must-fix

None.

## Optional

1. **Deck tile on `/b1`, slow connection (worth doing).** After a tap on a deck nothing changes until the new page is there: no text, no mark, nothing for a screen reader. If the user taps as soon as the page works, that takes about 2.1 s at 50 KB per second and 0.6 s at 200. The game button already shows "Yükleniyor…" in this case. The button of the mixed deck only changes from "Başla" to "Devam et", which looks like a different offer.
   Fix: the same rule as in `main-link.tsx` (`useNavigation`). While loading, the tile shows "Yükleniyor…" in place of "0 / 40", and the button of the mixed deck shows "Yükleniyor…".
2. **Loading in advance covers only the mixed deck.** After 5 s of waiting at 50 KB per second, the mixed deck opens at once (0.04 s), but a deck still takes 0.9 s and the game 1.0 s, because their own small files come only after the tap. Fix: also load the pages of a deck and of the game in advance.
3. **Goal reached with no new words left.** The report and the home page say "Bugünkü kartların tamam!", but `/b1` and the deck pages say "Bugünlük bu kadar". No contradiction, but one sentence for one state is calmer. Fix: on `/b1`, use "Bugünkü kartların tamam!" whenever cards were done today.
4. **Colors of the new decks.** `meinung`, `menschen` and `gesellschaft` are a little grayer than the first nine, in light mode close to `behoerden`. Name and drawing keep them apart. If you touch them again, make `menschen` a bit fresher in dark mode.

## Checked and good

**1. `/b1` and the lesson list**
- 320, 375, 768 and 1280 px: no sideways scrolling, axe clean, "Fikir ve tartışma" and "Opinions and discussion" fit.
- The single tile in the last row on desktop looks normal: same size, at the left. With 15 decks that row is full, and the phone gets the single tile.
- Two speech bubbles for `meinung`: understood at once.
- The other five drawings (smiling face, fork and knife, laptop, leaf, building with columns) are clear and in the same style. All 15 drawings can be told apart without color.
- Contrast of the drawings on their tiles is 4.6 or more in both themes (3 is needed). With red-green color blindness some colors look alike, so the drawings matter.
- Lessons appear in the order of D67 inside their groups.

**2. Cards of `meinung`**
- "einerseits ... andererseits" is one line at 375 px and breaks cleanly into two at 320.
- "obwohl" and "sondern" without a label leave no gap on the front, the back, or in the game. In the mixed deck the deck name stands there alone, which is fine. No empty description for screen readers.
- "ist dagegen" and "waren ... dagegen": both parts are gold and easy to read as one unit.
- At 375 x 629 and on desktop the card, progress bar and buttons keep their place between front and back. Only at 320 x 568 does the longest card scroll by 64 px, with everything in view.

**3. Lesson `trennbare-verben`**
- Both tables fit at 320 px without scrolling. The second one wraps in two lines per row and stays readable.
- All five exercises solved with the keyboard only at 320 x 568 (TR) and 375 x 629 (EN). The focus goes to each new question and to each result, and the result says what was right.
- All answers are 44 px high or more. The other correct order in exercise 4 is shown.

**4. Home page of a new user**
- "Bir soruyla bilgini ölç" and "Try a question" are one line at 320 and 375 px.

**5. Slow connection**
- No empty page and nothing jumping. The old page stays until the new one is complete.

**6. Daily goal with few words left**
- Tested with 4 new words left, 14 left, and only 3 to repeat, in TR and EN. Numbers agree on the report, `/b1`, home, the mixed deck and "İlerlemem". Confetti comes each time the goal is reached. Only the sentence in optional point 3 differs.
