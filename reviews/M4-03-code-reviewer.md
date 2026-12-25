# M4-03 code review, round 1

**Verdict: CHANGES_REQUESTED**

One blocking finding. The rest is good.

## Must-fix

1. `blocking`, `src/progress/backup.ts`, `isPossible` and `toBackup`: some real users get a backup that can never be loaded. If the clock of the device was once wrong, or was set forward for a game, and a card was rated then, the saved progress has a day in the future. The app lives with that. "Save to a file" says "Your backup is ready", but `readBackup` refuses the file as invalid. Tried with a card rated on 2030-01-01. The user learns this only when the progress is already lost. Fix: repair such values in `toBackup`, for example `due` at the latest 30 days from today and no days after today, or accept them when loading. Add a test: whatever `parseProgress` accepts as undamaged can be saved and loaded. This changes D72 a little.

## Optional

1. `suggestion`, `src/progress/backup.ts`: the number of entries has no limit. A made-up file of 1.4 MB with 65,000 lessons and a long streak is accepted, and then one calculation of the streak takes over two minutes. The home page, `/b1`, and My progress would freeze at every visit, and "Undo" is gone after a reload. No real file looks like this. Fix: allow at most 1,000 lessons.
2. `suggestion`, `src/components/backup-box.tsx`, `shareOrDownload`: the address of the file is removed after 10 seconds. Safari on the iPhone asks before a download, and somebody who answers later may get nothing (not tried). Fix: 60 seconds or more.
3. `suggestion`, `src/components/backup-box.tsx`, `save`: a second slow tap while the share sheet is opening makes `share()` fail with `InvalidStateError`. Then a download starts as well, and the event is sent twice (read in the code). Fix: ignore taps while saving.

## The five choices

- **Box hidden with a newer version:** right. The app does not know that progress, so a file would be empty.
- **No success message when saving fails:** right, and the event is not sent either.
- **Exam start at most 24 hours ahead:** right for files. See must-fix 1 for progress that already has such a value.
- **Question also with only a running exam:** acceptable. It is not needed, because the exam stays, but it does no harm.
- **Undo restores the state before loading:** right. What another tab did since then is lost, which is rare and fits the word "Undo".

## Checked

- **Hostile files:** `__proto__` in three places, 900,000 levels of nesting, huge, negative, and broken numbers, wrong types, version 0, negative, and as text: refused or harmless, and nothing outside the progress changes. Accepted files with unknown ids and a study place of 100,000 were loaded in Chromium, and all ten pages open without an error.
- **Old progress:** the files of version 1 to 4 in `tests/fixtures` load, and save and load gives the same progress without the running exam.
- **Storage:** full, blocked, and a second tab are right. A refused file changes nothing.
- **Share sheet:** nothing waits before `share()`, so the tap still counts in Safari. A closed sheet does nothing, other errors lead to the download.
- **Events:** as in the tracking plan, apart from optional 3.
- **Texts:** all from the language files, no em dashes.
- **In my copy:** lint of these files and their 197 tests pass.

Not tried: a real iPhone, Safari, the installed app.

# Round 2

**Verdict: APPROVE**

The blocking finding and the three optional ones are solved.

## Checked

- **Repaired state:** the app can handle it. Every repaired file I tried is valid for `parseProgress`, exams keep their order, and exams with a start in the future get different starts.
- **Nothing the app writes is refused:** I compared the checks with the code that writes exams, cards, and lessons. The duration of an exam always stays between 0 and 3600 seconds, also with a wrong clock. The developer's test with 500 random states covers the rest.
- **Hostile files:** broken nesting, `__proto__`, negative and huge numbers, and impossible days are still refused. Days in the year 9999 are repaired. The slowest allowed streak, with 1000 lessons, takes about 0.2 seconds instead of over two minutes.
- **Saving, in Chromium at 375 x 640 with a simulated share sheet:** two taps open one sheet. After a closed sheet, saving works again. After another error, one download starts, and saving works again. The message is visible above the lower menu each time.
- **In my copy:** build, lint of these files, and 201 tests pass.

## Optional

1. `suggestion`, `src/components/backup-box.tsx`, `save`: if a browser never answers `share()`, the button does nothing until the user leaves the page. The same happens if the download code throws, because `isSaving` is then not reset. I have seen neither. Fix for the second case: `try` and `finally`.

Not tried: a real iPhone, Safari, the installed app.

# After round 2

**Verdict: APPROVE**

Finding 1 of M4-08 is solved in `src/components/backup-box.tsx`. No new findings.

- **Later work:** cannot be dropped. "Undo" compares again with the storage at the moment of the tap, so it also notices a tab that saved just before. Only two tabs that save within the same instant could still collide, as with every other save in the app.
- **Going away without a reason:** no. Nothing on "My progress" writes by itself, and a storage message with the same text keeps the button. It also stays if the loaded progress could not be saved. Another tab can write without a tap when the time of its exam runs out, but that is real work.
- **Focus:** if the button had it, it moves to "Your progress is loaded." Otherwise it stays where it is.
- **In my copy:** lint of these files, types, and the tests of the box, the page, and the saved progress pass. Read and tested, not tried in a browser.
