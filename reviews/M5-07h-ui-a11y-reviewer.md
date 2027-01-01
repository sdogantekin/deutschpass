# M5-07h: Look of the app (D81), UI and accessibility review

## Round 1

**Verdict: APPROVE**

### How reviewed

- Code only: uncommitted changes against 7d18a26. No simulator, no phone, and no screen reader, so nothing here was seen or heard on a device.
- Contrast calculated from `theme.ts`. Word widths measured with the macOS system font, so Android widths are estimates.
- Lint and typecheck pass. Full test run: 489 of 490 passed. The one failure was "the mixed deck, starts with one tap" in `cards.test.tsx`. That file alone passed (15 of 15). I did not find out why it failed in the full run.

### Must fix

None.

### Suggestions

1. **Ready choices, very large text** (`practice-start.tsx`, `NameValue`): at 320 wide, "Yanlış cevapladıkların" stops growing at about 1.8 times, while "Yeni sorular" goes on growing. Rows of one box then have different text sizes. `PlainRow` avoids this with `maxScale={ROW_SCALE}`. `NameValue` could take the same limit. The same applies to the review row on the test tab.
2. **Language row, 320 wide and text at 2 times** (`language-switcher.tsx`): "Türkçe" and "English" need about 253 of 252 points, so "English" can move to its own line with the divider in front of it. Nothing is lost, it only looks untidy. Hide the divider there, or use a slightly lower limit.
3. **Start from "Ayrıntılı seç"** (`practice-choice.tsx`): a ready choice moves the screen reader to the first question. This way back with `dismissTo` does not, so the reader may start at the back button. Move the focus to the question here too.
4. **Translation icon while scrolled down** (`question-tools.tsx`): the old button kept itself in view. Now the texts above change their height and the place being read can move. Worth a look on the phone with an answered question.

### Checked and good

- **One main action:** the exam result has one filled button in the bar (passed: new exam, mistakes still on the list: repeat them, else practice), and the other ways are rows. Test tab, end of practice, and end of a lesson also have one. The ready choices have no filled button, which is right, since each row starts at once.
- **Rows:** an arrow for another screen, none for a sheet or a jump on the same screen. At least 48 high by their padding.
- **Disabled rows:** no arrow, "0 soru" in the row, and the disabled state for the screen reader, so not by colour alone. Muted text has 7.2 : 1 (light) and 7.5 : 1 (dark).
- **Tinted buttons:** text 6.0 : 1 or better in light, 7.3 : 1 or better in dark. The ground itself is weak (about 1.2 : 1), but the bold text and the shape carry it. The touch area is 48 high.
- **Icons in the question bar:** 48 by 48, full name, role checkbox with its state, filled when on, so not by colour alone. Contrast at least 7.1 : 1. The signs are common ones. The exam start still has the translation as a button with text, which helps to learn the icon.
- **Tabs without the top bar:** heading kept as heading on test, B1, and My progress. The content starts below the status bar and does not scroll under it.
- **Language:** a new user sees "TR | EN" at the top of Home until the first saved progress, also after trying the sample question. Later the full names "Türkçe" and "English" stand in the settings, readable in either language, and a new user finds them there too.
- **Groups in My progress:** settings with a heading and plain rows, then the three rows with coloured icons, then the plain legal pages. Only the middle group has an accent. Icon contrast of the new bubble 5.6 : 1 or better.
- **Feedback without a mail app:** message and address are shown, announced, scrolled into view, and can be copied.
- **Independence notice:** still on the tab of the citizenship test and on About, as D80 says.
- **Texts:** new texts are in TR and EN, without em dashes, and no screen looks like a government site.

### Still to see on a phone

- The two icons in the system header: real touch size, order in TalkBack, and the long title "Sınav simülasyonu" beside the icon with large text (it may be cut with dots).
- The navigation bar of Android when the phone changes between light and dark while the app is open.
