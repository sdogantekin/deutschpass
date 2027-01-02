# M5-07h code review

Uncommitted changes, compared with `7d18a26`. Verdict: **APPROVE**. No blocking finding.

## Suggestions

1. `mobile/src/components/results.tsx:24`: "Go to practice" only opens `/practice`. If the last practice in this session of the app was finished and its summary was left with the back arrow, the user lands on that old "Practice finished" instead of on questions. The button did this before too, but now it can be the one main button after a failed exam. Fix: `startNextPractice(catalog, progress)` before opening, as Home and the tab of the test do. Found by reading, not tried.
2. `mobile/src/components/box-heading.tsx:6`: `MAX_SCALE` no longer needs `export`. Its only user, `reminder-box.tsx`, is gone.

## Checked, no finding

- **Rules, progress, site:** in `src/` only new texts under `app` in both locale files. No other file of the site, no rule and no saved field changed. No em dashes.
- **Ready choices:** the number and the start use the same options, so they always agree. Without a state they count only general questions, and the screen says so; with a state its questions are in. Empty choices are disabled and grey. Practice of state questions alone is still possible behind "More options", and starting there leads back to the test tab, not to the choice.
- **Main button after an exam:** passed: new exam. Failed with a wrong answer still on the list: repeat. Failed with 0 wrong, also with old mistakes: practice, and the old ones stay reachable as a quiet row under the name of their screen. Mistakes that have left the list, or belong to another state, do not count.
- **Backup:** the logic is the same as before, only the buttons are rows. The question comes whenever there is own progress. Undo, the running exam, and the checks for another tab or a later change are kept.
- **Feedback mail:** the address comes from the Impressum text, a test fixes it in both languages. Subject and body are encoded, the body has only the version of the app. Without a mail app the address is there to copy.
- **Language:** the first start still follows the saved choice, then the phone. New users have the switch on Home, all users have it in the settings.
- **System bar:** the package is loaded only if its native module is there. It exists only for Android, so iOS and older builds skip it. It is the only new package.
- **Top bar icons:** they go away with the question, so none on the summary. The exam offers only the translation.
- **Double taps:** rows call `firstTap` themselves, and no action inside calls it a second time.

Run: 222 tests in 11 files of `mobile/`, tsc. Not run by me: the other tests, lint, bundle, site gates. Nothing seen on a phone.
