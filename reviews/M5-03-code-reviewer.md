# M5-03, code review, round 1

**Verdict: APPROVE**

Reviewed: the uncommitted files on `m5-android` against D76 (parts 3 and 8) and D72. All experiments ran in a copy outside the repository.

## Must fix (blocking)

None. I found no way to lose progress with normal use.

## Suggestions

1. **`mobile/src/components/backup-box.tsx:87`, the question outlives the screen (please fix before the commit).** Leaving the screen clears the messages and the undo, but not `backup`. On an iPhone the first try of the dialog can be ignored, so the user has up to 0.7 s to tap another tab. The dialog then appears over that tab. I saw this in a test: after going to Home the question was still there. Nothing is lost, because it still asks. Fix: also call `setBackup(null)` in the `useFocusEffect` cleanup. With this line, the backup and screen tests and the type check pass.
2. **Same file, `choose`:** if the file is read only after the user has left, the progress loads and "Undo" is still there on return. D72 ends undo when the user leaves. Very unlikely, because reading takes milliseconds. Fix: do nothing after `pickBackup()` if the screen is no longer in focus.
3. **Same file, `onConfirm`:** if "Use the file" runs twice before React has drawn, "Undo" brings back the file and not the user's own progress. I could only force this by sending both presses in one step. Two presses one after the other are safe, so I do not expect it on a phone. The result would be a real loss, so a small guard is worth it: a ref that lets `onConfirm` run once per question.
4. **Two rules have no test.** All tests still pass without:
   - the check `current !== undo.after` in `replaceProgress`. The button disappears anyway, so this is only the second protection;
   - `clearInterval` on unmount in `confirm-dialog.tsx:44`. A test that closes the dialog before it is shown and expects `jest.getTimerCount()` to be 0 would cover it.
5. **`mobile/src/backup-file.ts:24`:** the shared file stays in the cache, one for each day. Not deleting it right after the share is correct, because an Android app may still be reading it. Optional: delete older `deutschpass-*.json` files before writing a new one.
6. **`mobile/src/backup-file.ts:43`:** if deleting the copy fails, a good file is reported as invalid. Nothing is lost. Fix: ignore an error of `delete()`.

## Answers to the questions

- **Losing progress:** damaged data is kept under the second key before the first write, and if that fails, nothing is written. Newer data is never written over. Broken, foreign, newer, and too large files leave the storage unchanged byte for byte. A running exam stays, also after undo. Any later change ends the undo.
- **Retry every 0.7 s:** two dialogs cannot stay open, because each try removes the one before. It stops when the phone reports the dialog as shown, and when the dialog is closed. It does go on after the screen is left (suggestion 1). If a phone needed more than 0.7 s to show the dialog, it would flicker and try again; please watch for this on the slowest phone.
- **`text.tsx`:** only the text itself is replaced, and state around it stays (tested). The cost is one listener per text, and a new drawing only when the text size changes. A screen reader may lose its place on that one text at that moment. The lint rule keeps the plain `Text` out.
- **Temporary files:** the picked copy is deleted, also for a bad file. Writing the same name twice replaces the old content on both systems (read in the installed package).
- **Share sheet and file picker:** both answer when they are closed, also by swiping on iOS, so the buttons do not stay blocked (read in the installed packages).
- **Jest limit of 30 s:** acceptable. The slowest test file takes about 12 s in total, with the start of Babel. The price is that a hanging test fails later.
- **Site:** the only change in `src/` is one new text in `tr.json` and `en.json`, which the site never shows. In `tests/` there is one new test and one fixture.
- **Texts:** TR and EN complete, no em dashes, no "page" or "browser" in the texts that the app uses here.

## "Done when" of D76

| Point | Proof |
|---|---|
| Versions 1 to 4, damaged, newer | Tests, with the shared rules and a fake database |
| Backup from site to app and back | Tests: both write and read the same file, byte for byte |
| Bad files, dialog, undo, running exam | Tests |
| Closing the share sheet or picker | Tests with fakes, and the code of the packages |
| A change, then ending the app at once | **By hand on both systems** |
| Real file from the live site, and back | **By hand on both systems** |
| "Save on this phone" in the share sheet of Android | **By hand** |

The tests replace the database, the files, the share sheet, and the picker, so they cannot prove the last three. Please note the results in `TASKS.md` before DONE.

## Gates

App: lint, type check, all 48 tests, and `expo-doctor` (21 of 21) pass. Site: the tests in `tests/progress` and `tests/i18n` pass (200), and lint of `tests/progress`. I did not run the bundle, the build of the site, or its other tests.
