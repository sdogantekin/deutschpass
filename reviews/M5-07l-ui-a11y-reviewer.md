# M5-07l: Recorded voice with a bar (D82), UI and accessibility review

## Round 1

**Verdict: CHANGES_REQUESTED.** Two small fixes, both found in the code and not yet seen on a phone.

### How reviewed

- Code only, compared with ba32517. Lint and typecheck pass, all 525 tests pass.
- **Not seen or heard:** no phone, no simulator, no screen reader, no recording played. Sizes come from the styles, and text widths from the macOS system font.

### Must fix

1. **iPhone, iOS 26: a drag on the bar can close the text** (`app/_layout.tsx`). Since iOS 26 a swipe to the right goes back from anywhere on the screen. The card screens therefore have `BACK_FROM_EDGE`, but `text/[slug]` does not. Dragging the bar to the right is the same movement, and leaving loses all answers, since nothing is saved. Fix: add `...BACK_FROM_EDGE` to `text/[slug]`.
2. **Android: the bar loses its name while it plays** (`play-bar.tsx`). `aria-valuetext` becomes `undefined` when playing starts. React Native then sets the value to null, and on Android `setAccessibilityValue(null)` also clears the content description (`BaseViewManager.java`, line 463). The name is not sent again, so TalkBack would find a slider without a name. Fix: an empty text instead of `undefined` while it plays. The test checks for `undefined` and has to follow.

### Suggestions

1. **"Devam et" and "Devam" on one screen (TR):** the paused recording says "Devam et", and the main button at the bottom says "Devam" for the next question. After an answer both are active. Use "Dinlemeye devam et" (about 156 wide, fits at 320). English has "Continue" and "Next", which is clear.
2. **The box is high during the questions:** about 235 points. On a 375 by 667 phone the question starts at about 380 and only some of the answers are in view without scrolling. Calmer and shorter: "10 saniye geri" and "Daha yavaş" in one row, or a smaller box on the question screens.
3. **Tap on the bar** has no `maxDistance`, unlike the card. A short flick to scroll that begins on the bar could count as a tap and move the place. Add `.maxDistance(SLOP)`.
4. **320 wide in English:** time and "Back 10 seconds" need about 257 of 244 points, so the button goes to its own line. Nothing is lost. "Back 10 sec" would fit. Turkish fits closely (about 233).
5. **Empty part of the bar** is weak against the box (about 1.3 : 1 light, 1.4 : 1 dark). The knob and the times carry the meaning, so this is small. A thin edge in `muted` would show where the bar ends.

### Checked and good

- **Main action:** "Dinle" is filled until the first tap, then the questions take over. One button changes between "Dinle", "Duraklat", and "Devam et".
- **Bar:** touch area 48 high over the whole box, knob 20, tap and drag both work, and a movement up or down is left to scrolling. "10 saniye geri" does the same without a drag.
- **Screen reader:** role slider, name "Kayıttaki yer", value in words, steps of 10 seconds. While it plays, the place is said only after a step, so it does not talk all the time. With a screen reader the recording pauses at the next question.
- **Times:** "0:12 / 0:39", digits of equal width, also read as words. With "Daha yavaş" both times are those the user hears.
- **Slower:** a checkbox with its state. It changes the speed at once and no longer starts from the beginning.
- **Speaker on the cards:** 48, loudspeaker or stop sign, name changes with it. Cards without a recording have no sign.
- **No German voice needed:** the line about the missing voice is gone, and all texts are offered.
- **Dark:** knob and filled part are gold on the dark box, well above 3 : 1. **Largest text:** time and button move below each other. **Reduced motion:** the bar jumps instead of gliding.
- **Texts:** TR and EN natural, no em dashes, no explaining notes.

### Still open from M5-07j and M5-07k

- People who cannot hear still reach the text of a listening exercise only after all questions. This is for the human to decide before the stores.

### Still to try on a phone

- Drag near the left and right edge with the back gesture of Android, and a flick that starts on the bar.
- TalkBack: steps on the bar while paused and while playing.
- A call or pulled headphones, and the silent switch of an iPhone.

## Round 2

**Verdict: APPROVE**

Code only again: no phone, no simulator, no screen reader. Lint and typecheck pass, all 527 tests pass.

- **Must fix 1, done:** `text/[slug]` has `BACK_FROM_EDGE`.
- **Must fix 2, done:** the value is an empty text while it plays, so Android keeps the name. Still worth one check with TalkBack.
- **Words:** "Dinlemeye devam et" and "Continue listening" are natural, fit at 320, and no longer sound like "Devam" and "Next".
- **Tap on the bar:** has `maxDistance`, so a scroll that starts there does not count as a tap.
- **Edge of the bar:** in `muted`, at least 7 : 1 on the box in both modes.
- **Check box:** the label now shrinks instead of filling the row. The other uses (saving a question, flag in the exam, translation in the result) stand in columns, so the whole row stays the touch area and long labels still wrap.
- **One row for back and slower:** English needs about 221 of 244 points at 320. Turkish needs about 270, so it wraps at 320, and fits at 360 (284) and 375 (299).

**Wrapping in Turkish at 320 is fine. Keep "10 saniye geri".** It is understood at once, and voice control finds the button by the words that are seen. "10 sn geri" would need about 239 of 244 points, so it could still wrap with slightly larger text. Phones this narrow are rare, and nothing is lost there.

No new findings. The question about people who cannot hear stays open for the human, as in round 1.
