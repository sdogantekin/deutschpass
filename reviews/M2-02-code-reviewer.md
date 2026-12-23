# M2-02 code review

Verdict: `APPROVE`

No findings, neither blocking nor suggestions.

## Checked

- **Gates:** lint, test (719 tests), `validate:content`, and build pass in a copy of the working tree, taken before most of the M2-04 files appeared. The tests also pass with the system time zone set to UTC, Auckland, and Los Angeles.
- **Version 1 progress:** I created progress with the version 1 code from `HEAD` (300 practice answers, a bookmark, one submitted and one running exam) and opened it with the new code. Nothing was lost, no backup was written, and the running exam could be answered and submitted.
- **Damaged fields:** each new field falls back alone. The raw text still goes to the backup first (D21, unchanged code).
- **Study place:** a new state resets only the state position, in the same update. Choosing the same state writes nothing. A position after the last question shows the last one and writes nothing until the user moves on.
- **Hydration and focus:** the saved place is read only after hydration, and question 1 does not flash up first. Focus moves to the question on each step, but not after a reload.
- **`day.ts`:** `localDay` matches `Intl` in six time zones from 2011 to 2027, at 3.5 hour steps. `addDays` steps correctly through 7,000 days in each of them.
- **Changed older tests:** "reading saves only the place" still compares the whole stored object, so a change to results or bookmarks would fail. "Old data is migrated on reading" now starts at version 1 instead of 0 and still proves that a step runs on reading. The version numbers in the "newer" tests had to go up by one.
- **Deliberate breaks:** the tests caught 31 of 32. The one that survived removes the format check in `isDay`. That changes no result, because the comparison with `utcDay` already rejects other formats. D34 asks for the check, so it can stay.
- **Scope and decisions:** every change traces to the task. D17 and D24 are updated, and the code follows D33 and D34.

## Not checked

A real browser. The study place after a reload is part of M2-12. The M2-04 files were not reviewed.
