# M5-06b code review

Verdict: **APPROVE**. No must-fix.

Rerun and green: in `mobile/` jest (365), tsc, lint; for the site vitest (2031), lint. Not rerun: builds, `validate:content`. Nothing seen on a phone or simulator. This is a check against the code, not legal advice.

- **Text:** compared by script, TR and EN equal the draft word for word (only white space ignored), with the date filled in. The draft is still ignored by git.
- **Site:** in both language files only `app.privacy` and `app.imprint` are new, everything else is identical. No other file of the site changed.
- **Statements against the code:**
  - Stored: three kinds of data, as the text says: progress (with a safety copy of an old or unreadable one), language, and reminder.
  - Network: no call in the app's own code; `track()` does nothing, and the code that sends to PostHog is not imported.
  - File: goes only to the share sheet of the phone.
  - Backups: Android's backup is on by default, and nothing in the config turns either system's off.
  - Reminder: planned on the phone, no push token requested.
- **Links:** the three pages open from all four start screens, and back works; tested for all 12 ways.
- **`web-link.tsx`, `paragraph.tsx`:** not moved quite unchanged: each got one new optional property (`isOneWord`, `language`). About does not use them and keeps the same styles.
- **Tests:** they prove that each screen shows exactly the text of the language file, in order. They do not compare with the draft; the script above did.

## Notes, no change needed

1. The reminder stops after 14 days without opening the app. The text says "on days when you have not practiced", which is a little broader, but promises nothing wrong about data.
2. The Android package for reminders contains Firebase. Without a Firebase configuration, which this app does not have, it should send nothing. This is not proven here: watch the network traffic of the first Android build before the store answers (M5-09).
3. If analytics is ever turned on in the app, "does not collect usage data" becomes wrong, so the text must change first.
