# M3-11 code review, round 1

**Verdict: APPROVE**

A finished lesson counts in the week and the streak, as D60 says. No blocking findings.

## Findings

1. `suggestion`, `src/i18n/locales/en.json:343` (`pages.b1.week.open`): "not practiced" is also read out on the home page, for a day on which the user only answered citizenship test questions. Those days do not count (D60), so the text is wrong there. The old "no cards" was exact. Only screen readers get this text. Fix: "no cards or lessons". The Turkish "boş" is fine.

## Checked

- Gates in a copy of the working tree: lint, content, build, 1659 tests, all pass.
- Saved data: `src/progress` is unchanged, the version stays 4. In Chromium, opening home and `/b1` (TR, EN) does not change what is saved.
- Streak against a simple count of days: 20,000 random histories, no difference. For the 10,000 with cards only, also no difference to the old streak.
- Days before version 3, today still open, and the clock set back are right and have tests. After the clock is set back, days still to come no longer count.
- Damaged data: a huge streak stops at 10,000 days. Days in the years 0000, 0001 and 9999 cause no error.
- Cost: 0.5 ms for a streak of a year, 17 ms for the damaged worst case, both with 20 lessons.
- Chromium, 375 px: a user with only a lesson sees the week and "1 day" on both pages. A lesson yesterday and a card today give 2 days. No sideways scrolling.
- 7 deliberate breaks: 6 fail a test. Without the limit of 10,000, the test run hangs until it is stopped.
- No hard-coded text, no em dashes, no change of events.

The known limit (after a day with only a lesson, days before version 3 can drop out) is accepted and not a finding.
