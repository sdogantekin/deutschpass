# M5-07g UI and accessibility review: links as rows at the end of My progress

Verdict: **APPROVE**

Reviewed from the code of 175f04e and the picture of the Redmi (TR, normal text size: Home and My progress of a new user in light, My progress also in dark). Not seen: a user with progress, EN, large text. No screen reader. Contrast and widths are calculated. Lint, typecheck, and the 469 tests of the app pass here.

## Must fix

None.

## Suggestions

1. **"Yedek dosyasından yükle" of a new user: yes, a row is better.** Between the boxes, the underlined link looks left over, and it is the only one of its kind on the screen. Put it in a `RowBox` of its own with one plain `Row`, without an arrow, because the file picker opens. Its place below the reminder is right. The messages after loading stay below the box.
2. **"Hakkında" at the largest text: small, but cheap to fix.** Only the looks suffer; every word is whole and readable. At 320 the three rows stop at about 2.8, 2.1, and 1.9 times. `maxScale={2}` on the three texts makes them equal from about 340 wide on and nearly equal at 320, and 200% stays possible.
3. **`PROJECT.md` and D80 no longer say the same.** `PROJECT.md` asks for the independence notice in "footer and About page"; the app has no footer now. The notice stands on the tab of the citizenship test and on About, the translation notice on About, so both are visible as D80 decides. Add half a sentence for the app there, with the yes of the human.
4. **Outside this task:** in the dark picture, the bar with the three system buttons stays light. Check whether the app or the phone decides that.

## Checked and good

- **Rows:** the whole row is one button over the full width of the box, at least 48 high (72 with an icon). Its name is the visible text. The icons and the arrow have no name and take no focus; nothing in a row is focusable, so TalkBack gets the name.
- **Contrast of the icons on their ground:** star 5.9:1 in light and 6.5:1 in dark, share 4.6:1 and 3.8:1 (3:1 is needed). Arrow and text are above 7:1.
- **Order and groups:** own progress, reminder, backup, then rate and recommend, then About, legal notice, and privacy. The icons and bold text set the first group apart, and the legal rows are plain and easy to find. No arrow on "Arkadaşına öner" is right.
- **Large text:** the icon moves above its text, and the rows grow with it.
- **End of Home:** it ends with its last box and the usual space. Calmer than before, and nothing is missing there.
- **Home sections:** they use the same rows now and look as before in the code.
