# M5-07 UI and accessibility review: daily reminder in the app

Verdict: **APPROVE** (no must-fix)

Reviewed from the code and the image only: all uncommitted files, compared with M5-07, P27, and the boxes around the new one. No simulator, no screenshots, no screen reader, and I did not run the gates. Contrast is calculated, screen reader behavior is read in the installed React Native.

## Must fix

None.

## Suggestions

1. **1.5 seconds is too short with a screen reader** (`LOOK_MS` in `use-reminders.ts`). The focus moves to the heading of the result, and the question of the system then cuts off the reading. It happens once and the result stays on the screen, so no must-fix. Fix: with `AccessibilityInfo.isScreenReaderEnabled()`, wait clearly longer, for example 6 seconds. Without one, 1.5 seconds is just enough: the confetti ends after 1.4.
2. **Changing the tab does not stop the wait** (`useReminderQuestionOnReturn` in `(tabs)/_layout.tsx`). The focus belongs to the layout around the tabs, so a user who comes back and goes straight to another tab, or to a screen inside a tab, gets the question in the middle of that. Fix: start the wait again, or drop it, when the path changes.
3. **Android: the way to the permission is longer than needed** (`getPermission` in `reminder.ts`). `Linking.openSettings()` opens the general app info, where the user still has to find "Notifications". The notification page of the app can be opened directly (`Linking.sendIntent` with `android.settings.APP_NOTIFICATION_SETTINGS` and the package name). That explains itself without a note. On an iPhone, the page of the app in the settings is fine.
4. **A screen reader gives no warning that the tap leaves the app** when the system forbids notifications. A spoken `accessibilityHint` only for that case ("Opens the settings of the phone") would help. Nobody sees it, so it is not a note in the UI.
5. **The name of the switch can become larger than all headings** (`reminder-box.tsx`). Box headings stop at 1.95 times (39 points), this text does not: on a phone 430 wide with the largest text it can reach about 60. Fix: the same `maxScale`.

## Only suspected, check on a phone

- After turning it on, the switch moves only once the system has answered. VoiceOver and TalkBack should then say "on" by themselves.
- After the question of the system, the focus should return to the result.
- After the settings, the switch should show the new state at once (the code reads it again when the app comes to the front).
- Android, 24 points: the three dots of the icon stay apart.

## Checked and good (in the code)

- **Switch:** one focus stop with role, name, and state. VoiceOver gets the real switch trait with the value 1 or 0, TalkBack the class `Switch` with "checked". The whole row is the tap area, at least 48 high.
- **Look:** drawn by the app, the same on both systems, and in the style of the checkbox. State is shown by the side of the knob and by filled or outlined, not only by color.
- **Contrast:** track on the box 7.3:1 (on) and 7.2:1 (off) in light, 9.2:1 and 7.5:1 in dark; the knob has the same values. Name 16.4:1 and 13.6:1.
- **320 wide, largest text:** by calculation the name breaks only between words in both languages, and the switch keeps its place and size.
- **Honest state:** off as long as no reminder can come, also before the question and when the system forbids it. If the user comes back from the settings without a change, it stays off.
- **Place:** between progress and backup, also before the first practice. The name says everything, so the box needs no heading.
- **Moment:** never at the start, over a question, or during an exam; only on a day with practice and only once.
- **Texts:** short, friendly, no pressure, no mention of a missed day or a streak. The Turkish is natural, "19.00'da" is right. No em dashes, no small notes, all through i18n.
- **Icon:** white on transparent, centered. The "D" with three dots is readable scaled down to 24 pixels. Nothing looks official.
