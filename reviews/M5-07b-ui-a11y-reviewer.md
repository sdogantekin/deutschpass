# M5-07b UI and accessibility review: cards that follow the finger

Verdict: **APPROVE**

Reviewed from commit ce29d5b and frames of the recording of a Redmi (light mode, Turkish, normal text size). No phone, no simulator, no screen reader. In a copy of the commit, typecheck and the 71 tests of the cards, the screen, and the button names pass; I did not run the other tests. Contrast is calculated.

## Must fix

None.

## Suggestions

1. **The eyes do not see when a drag counts** (`AnswerSign`). The mark grows evenly, and only the tick of the vibration tells that the limit is passed. Without vibration, for example when it is off on the phone, this is a guess. Let the mark change at the limit, for example to a full ground with light text.
2. **Turning back has no button** (`handleTap`). D77 says that every gesture has one. Nothing is lost, because the back also shows the word and its forms. Either note it in D77 as an exception or leave it.
3. **A drag over the limit vibrates twice shortly after each other** (tick, then light), besides the turn. That is up to three for each card, all light. The human felt it on the phone and agreed; if it is too much in long sessions, leave out the one for the turn first.

## Checked and good

- **Buttons:** "Show answer", "No", and "Yes" stay and do the same as tap and drag. A button and a drag together count once. A drag can be taken back before the finger leaves.
- **Not only color:** the mark has a tick or a cross and the word, in a thick frame. It is on the side that stays in view longest.
- **Contrast of the mark:** text and sign at least 5.5:1 in light and 6.2:1 in dark; the frame at least 6.3:1 and 7.5:1.
- **Screen reader:** the content changes at once, without a flight or hint. The focus goes to the meaning, then to the next word. The card below, the card that leaves, the other side, the mark, and "Did you know it?" before the turn are hidden. A tap does not take away the back that is being read.
- **Reduced motion:** no turn, flight, tilt, spring, or hint. The card only follows the finger.
- **Large text and long cards:** up and down stays with scrolling, the back grows with its text, and the mark comes into view when the top of the card is not. The mark stops at 1.6 times. A new card starts at the top.
- **320 wide:** the limit is about 107 points; the mark and both buttons fit.
- **Hint:** 12 points to the right and back in about half a second, once in a session. Calm in the frames, and no mark appears.
- **Edges:** 32 points on each side belong to the back gesture of the phone.

## Still to see on a phone (M5-08)

- VoiceOver and TalkBack: the focus after "Show answer" and after "Yes", and that nothing of the card below is read.
- Dark mode: the edge of the card below, and the mark.
- Largest text at 320: a long card, scrolled down, then dragged, and turned back.
- Redmi: after a flight, "No" and "Yes" stay for a few frames (about 0.2 seconds) while the next word is already seen. Does a quick tap there do anything unexpected? By the code it cannot count twice.
