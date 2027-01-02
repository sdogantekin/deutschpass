# M5-07 code review, round 1

Verdict: **CHANGES_REQUESTED** (2 must-fix, both small)

Rerun and green: in `mobile/` jest (341), tsc, lint; for the site vitest (2031), lint. Not rerun: both builds, `validate:content`. Nothing was tried on a phone or simulator.

## Must-fix

### 1. blocking: an iPhone does not keep the hour in another time zone
`mobile/src/reminder.ts:131-143`, `mobile/tests/reminder.test.ts` ("an iPhone gets the hour, not a moment, so a trip changes nothing")

The package sets `dateComponents.calendar = Calendar(identifier: .iso8601)` (`ios/.../TriggerRecords.swift:55`). That calendar carries the time zone in which the plan was made, and it is stored with the reminder. Measured with Apple's `UNCalendarNotificationTrigger` on macOS, saved in Berlin for 2027-03-29 19:00 and read in another zone:

| Read in | As the package builds it | Without the calendar |
|---|---|---|
| Asia/Tokyo | 17:00 UTC (still Berlin 19:00) | 10:00 UTC (19:00 there) |
| America/New_York | 17:00 UTC (13:00 there) | 23:00 UTC (19:00 there) |

So the iPhone behaves like Android: a fixed moment until the app is opened again. The comment is wrong, and the test only checks the shape of the trigger, not what its name says. (Measured on macOS, not on an iPhone.)

Fix: use the `DATE` trigger on both systems and remove the iPhone branch, its test, and the calendar part of the fake. Opening the app plans anew for the new zone on both. If the hour must hold without opening the app, this trigger cannot do it, and that needs a decision.

### 2. blocking: the question also comes after an unfinished practice
`mobile/src/use-reminders.ts:51-62`, `mobile/src/reminder.ts:82`

P27 and the acceptance criterion say "after the first finished practice". `useReminderQuestionOnReturn` asks 1.5 seconds after any return to the tabs on a day with practice, so one rated card, or one answered question, and "back" is enough. The test "on going back from a running session, not before" fixes exactly this (1 of 2 cards rated). The system asks only once, so it is spent on this moment.

Fix: ask on return only if something was finished (the exam result needs the return, so the hook itself must stay), or let the human accept "after the first practice" and write it in `TASKS.md`.

## Suggestions

1. **A tap that starts the app throws, unseen.** `reminder.ts:97`: at that moment `getRootState()` is still undefined, so `openInTab("/")` throws a TypeError ("reading 'routes'"), which the `catch` swallows. Reproduced in jest with a cold tap. The app opens Home only because it always starts there, and the returned function no longer removes the listener. The test "that starts the app opens Home" cannot notice. At the start, only clear the response and do not call the listener.
2. **App killed while planning.** `plan()` removes everything and then adds up to 14 days one by one, at every return to the front. Killed in between, the later days are missing until the next opening. Schedule first (the same identifier replaces the old one), then cancel only the identifiers that are no longer wanted.
3. **The timer survives a change of tab.** It belongs to the whole tab layout. After a word game only, leaving the result at once and then going to Home within 1.5 seconds can put the question over the open first question there. Very rare.
4. **Android permissions.** `firebase-messaging` and `ShortcutBadger` are dependencies of the package (`android/build.gradle`), and their own manifests are merged only in a build. From memory, ShortcutBadger adds several badge permissions of phone makers. Look at the merged manifest of the first build, before the store answers (M5-09).
5. **Write down the decisions.** The own key `deutschpass.reminder`, what counts as a practiced day, and "not in a backup" are in no file under `docs/`. Add them to D76.

## Checked, no finding

- **Order:** `inTurn` keeps plans apart, a fault does not stop the chain, and the last switch or language wins.
- **Tap and clearing:** clearing the list does not touch the saved response on either system, and it is used only once.
- **Permission:** taken away or given in the settings is seen on return. The status reading for Android, including a channel that is turned off, matches the source.
- **Clock changes, year end, leap day:** right on both systems.
- **App open at 19:00:** without a handler the package shows nothing, on both systems.
- **Renders and plans:** a new plan only when the day, the language, or "practiced today" changes, not after every card.
- **`use-exam-expiry.ts`:** the site passes no callback, so nothing changes there.
- **`app.config.ts`:** in the computed config the iPhone entitlements are empty and there is no background mode. No exact alarm permission in the app config or the package manifest. No push token is requested without a saved registration, which the app never makes.
- **Texts:** all in TR and EN, no em dashes, no personal data.

---

# Round 2

Verdict: **APPROVE**, with one open question for the human (round 1, must-fix 2: the question after going back from a started practice). No must-fix left in the code.

Rerun and green: jest in `mobile/` (347), tsc, lint. Not rerun: site gates, builds. Nothing tried on a phone or simulator by me; the iPhone fault with `cancelAll` is taken from the developer's report.

- **Length of a plan:** always ends. Measured with the fake: 1 ms normally, 0.2 s after canceling, 2.0 s if nothing ever sticks. A plan never starts another plan. If 19:00 passes while planning, that day is skipped and the loop still ends.
- **Two plans:** still one after the other through `inTurn`. The next one waits for the removals, up to about 2 s. Before the system's question nothing is planned, so the question is not held up.
- **Reading back:** iPhone: the pending list of the system, so a reminder still listed is not yet gone. Android: the package's own saved list, which changes at once, so the first or second check is enough. It does not prove that the alarm itself is set, but `schedule` reports an error if that fails.
- **App killed while planning:** wanted days are written first, so none is lost (round 1, suggestion 2).
- **The tests notice faults:** without the wait 6 fail, without adding missing days 1, without the queue 1 (tried in a copy).
- **Also right:** `DATE` on both systems, the tap at the start no longer throws, the question is dropped on another tab or screen, `sendIntent` falls back to the normal settings.

Suggestion: if an iPhone ever needs more than 2 s to remove, the next plan can lose a day again, until the plan after it. Very unlikely; no change needed.

Still open from round 1: suggestion 4 (merged Android manifest, first build) and 5 (decisions in D76).
