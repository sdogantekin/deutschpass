# M5-07d code review

Verdict: **APPROVE**. No blocking finding.

Run: the about, screen, and screens tests (25 pass), tsc, ESLint for the changed files. The whole suite and the bundle were not rerun. Nothing was tried on a phone, and no merged manifest of a new build exists yet.

## Checked

- **Storage permissions:** not needed. Saving writes to the app's own cache and shares it through a `FileProvider`. Loading uses the file picker of the system. None of the installed Expo packages asks for these permissions in its Android code.
- **Badge permissions:** the 16 entries are exactly the active ones in the manifest of ShortcutBadger 1.1.22 (its four `com.android.launcher` ones are commented out there). That library runs only on `setBadgeCountAsync` with a number above 0, which the app never calls.
- **`SYSTEM_ALERT_WINDOW`:** used only by the developer tools of React Native. The debug manifests of the Expo template declare it themselves, as the comment says.
- **Reminder:** `RECEIVE_BOOT_COMPLETED`, `POST_NOTIFICATIONS`, and `WAKE_LOCK` are not blocked, so reminders come back after a restart. `VIBRATE` and `INTERNET` stay too.
- **Room at the bottom:** Android gets the inset plus 12 (60 with three buttons of 48, 36 with a gesture bar of 24, 12 without an inset). iPhone calculates as before. Inside a tab the inset is 0, so nothing changes there. Dialogs, lists, and screens without a bar already added room to the inset.
- **Keyboard:** the app has no text field (the word game has its own letters), so none opens over the bar.
- **Links and note (D78):** links only on Home, note on Home and the test tab, and the tests cover both directions.

## Suggestions

1. `docs/decisions.md:1844` (D76) still says that the note stands at the end of all four start screens. Add "changed by D78".
2. After the next Android build, look once at the permissions in the finished app and try on the Redmi: save and load a backup, and a reminder after a restart. The check above is from the source only.
