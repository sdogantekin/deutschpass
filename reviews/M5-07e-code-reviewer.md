# M5-07e code review

Commits: `8fa4725`, and the small follow-up `4e8ce32`. Verdict: **APPROVE** for both. No blocking finding.

## Suggestions

1. `mobile/src/use-rating.ts:19`: only a change of the path stops the wait. On `/test`, the sheet to choose the state (`state-line.tsx`) does not change the path, so after a passed exam the rating window can open over it if the user opens it within 1.5 s (6 s with a screen reader). Found by reading, not tried. Fix: call `endGoodMoment()` when a sheet opens, as `app-links.tsx` does.
2. `mobile/src/store-page.ts:4`: `APPLE_ID` is empty, so iPhone users get no "Rate the app" until it is filled in. Nothing reminds of it; add it to the notes of M5-10. Until the app is in Google Play, the Android link leads to a page that does not exist.

## For the human

The phone now also stores the date of the last rating window. The privacy text does not name it, and was left unchanged on purpose.

## Checked, no finding

- **When:** only after a passed exam of today or a streak of exactly 7, with at least 3 different days of practice. Days in the future do not count.
- **Once in 120 days:** the date is saved before asking. A damaged or future date starts the pause again. If it cannot be read or saved, no window comes.
- **Reminder first:** its question ends the good moment, so both never come together.
- **Never in the way:** only on the first screens of Home, Test and B1, after a wait. Not on results, in practice, during an exam, after a failed exam, or with the app in the background.
- **Cleanup:** the timer stops when the user leaves the screen, and the path is checked again after the reminder question. There are no new listeners.
- **Faults** are silent. The key is outside the progress, so it is not in the backup.
- **Sharing:** the address is in the message once on both systems, and cancel is silent. "Share your result" only on a passed exam.
- **Store links:** `market://`, then https; hidden on iPhone.
- **Packages:** only `expo-store-review`, also in the lockfile.
- **Texts:** tr and en, no em dashes, and the result text clearly says practice test. On the site, only the new `app.share` texts were added to the locale files, and no site code uses them.
- **Follow-up `4e8ce32`:** the score is invisible until counting starts, at most 500 ms. Screen readers get the true value from the start. Leaving early and coming back works.

## Limits

- The stores do not say whether a window was shown, so the 120 days can start without one.
- In TestFlight the package reports "not available", so the window cannot be seen there on an iPhone.

## Run

In `mobile/`: all 468 tests, tsc, ESLint pass. Site: all 2031 tests and ESLint pass. Not run: site build, bundle, `validate:content`, so "site output unchanged" comes from reading the diff. Nothing tried on a phone.

---

# Round 2

Commits: `04c90b2`, `2e6e3d0`. Verdict: **APPROVE**. No finding.

- **Privacy text:** the three additions are true. The day of the last request is stored on the phone, the rating is given in the store's own window or page, and the shared text goes only to the share sheet of the phone. tr and en say the same.
- **Screen:** "Sharing" stands with its heading between "Daily reminder" and "App Store and Google Play", in the same order as in the locale files.
- **Site:** its privacy text and pages are untouched; only texts under `app` changed in the locale files.
- **Sheet:** suggestion 1 is done. Sheets are rendered only while open, so a good moment ends only when one really opens. Suggestion 2 is in the notes of M5-10.

Run: the 111 mobile tests concerned, mobile tsc, and the 43 site tests concerned pass. Not run: all other tests, lint, builds. Nothing tried on a phone.
