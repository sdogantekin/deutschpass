# M5-07c UI and accessibility review: vibration, slides, bars, counting results, streak moment

Verdict: **APPROVE**

Reviewed from the code of 09b37ca, and the mark of the cards in 18ac2db. No phone, no simulator, no screen reader, so calm and feel are judged from times and kinds only. Lint, typecheck, and the 424 tests of the app pass here.

## Must fix

None.

## Suggestions

1. **"0 of 33" beside "Passed" for up to 1 second** (`CountUp` with `isOpening`, `MAX_OPENING_MS`). Normally the end of the screen movement starts the counting, so it is shorter. If the phone does not report that end, a wrong score stands still for a whole second, also for a failed exam, where it frightens. Lower the limit to about 500 ms, which is still longer than most screen movements.
2. **The streak moment is long at the largest text** (`streak-moment.tsx`). The week then has two days in a row, so four rows, about 400 points between the result and what follows. Nothing is cut and the screen scrolls. If it looks too long, show only the flame with its text when the week needs more than two rows.
3. **Several movements at once in the report after the cards:** up to three counting numbers, the bar, and the streak, sometimes with confetti. Each is short and all end within about a second. Look at the first report of a day; if it is restless, let the bar stand still there.

## Checked and good

- **Short and calm:** slide 220 ms over 56 points, bars 400, counting 500, chart 600, streak 600, the last three after a wait of 250. Nothing repeats, and a result or the chart that was seen stands still when it is seen again, until the app starts anew.
- **Screen readers:** with VoiceOver or TalkBack on, everything stands at its end at once. The counting texts also have the true value as their name from the start. Bars, the filling signs, and the week in the streak moment are hidden or part of a named element; nothing decorative takes the focus.
- **Focus and scroll:** they go to the same places as before. The slide moves only sideways, so the height to scroll to is right, and with a screen reader there is no slide.
- **Reduced motion:** no slide, filling, counting, or rising. The vibration stays, which is right, because it is no movement on the screen.
- **Exam:** the same tick for every new choice, and the look of a chosen answer is unchanged. Nothing tells right from wrong before the end. The vibration for a passed exam comes only after it is handed in.
- **Right and wrong in practice, lessons, and the game** feel different, and sign and words still say it too.
- **Streak moment:** part of the page, covers nothing, takes no focus, and no button waits for it. Once a day. At 320 and the normal text size, seven days fit in one row in both languages. The texts are the known ones, TR and EN. The colors are those of Home; the pale flame is seen only before it fills.
- **Chart:** the numbers rise with their bars, pass line and its label stand still, the text for screen readers is complete from the start.
- **Vibration:** one for each answer, one more when the streak grows or an exam is passed. Reading, going on, and bars have none.
- **Mark of the cards past the limit:** full ground with text at least 6.5:1 in light and 7.5:1 in dark. My suggestion from M5-07b is done; the change is also a change of shape from outline to full, not only of color.

## Still to see on a phone (M5-08)

- The result right after an exam: how long "0 of 33" stands, on Android and iPhone.
- The first report of a day, at the normal and the largest text, light and dark.
- The game: several wrong letters in a row. Is the vibration for "wrong" too strong there?
- Fast taps on "Next" while reading: does the fading flicker?
- VoiceOver and TalkBack: results are read with the true numbers.
