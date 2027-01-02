# M5-07d UI and accessibility review: links only on Home, room below the bottom buttons

Verdict: **APPROVE**

Reviewed from the code only: no phone, no simulator, no screen reader. The card files of M5-07b were not reviewed. Lint, typecheck, and the 394 tests of the app pass here, with the M5-07b changes in the same folder.

## Must fix

None.

## Checked and good (in the code)

- **Links:** About, legal notice, and privacy are only on Home, as buttons at least 48 high. From another tab they are two taps away, as D78 says; on Home they stand at the end, so scrolling comes on top.
- **Independence note:** on Home and on the citizenship test tab, at the bottom also when the content is short. It is plain text that grows without a limit, as before.
- **Disclaimers:** both notices are on About, and the footer that is left shows the independence note. This fits `PROJECT.md` and `requirements.md` together with D78. B1 no longer has the note, which is the decision of the human.
- **End of B1 and My progress:** no empty footer and no extra gap is left; the last part ends 24 above the tabs.
- **Room below the buttons:** Android 60 with three buttons, 36 with a gesture bar of 24, 12 without an inset. iPhone 34 with the home indicator, 12 without, as before. Inside a tab it is 12, because the tabs already keep the inset free.
- **Largest text and small height:** below 300 points of height per text size (400 with a part at the top) the buttons scroll with the content, and the content ends 24 above the inset. So nothing lies under the system buttons there either.

## Suggestion

- **Small Android phones with three buttons** (`screen.tsx`): the limits of 300 and 400 use the whole screen and do not take the inset away. At 320x568 and about 1.8 times, two buttons below each other with their room take about 200, and about 290 remain for the content. Usable; if it looks tight, use `height - bottom` for the limit.

## Check on the Redmi, when it is free

- Practice, a card, and the exam: the space below the buttons, with three buttons and with gestures.
- The same at the largest text, scrolled to the end.
- End of B1 and My progress, with and without progress.
