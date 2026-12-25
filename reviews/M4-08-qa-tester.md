# M4-08: Last QA before the launch

**Verdict: APPROVE** for the code. No bug of high or medium severity. The launch still waits for the legal pages and for analytics (human).

Own copy and build, `npm run preview`, Chromium (Playwright), without touching the project. `gates.sh` on the current tree: 2016 tests passed, content valid, lint and build pass. No automated tests added: I found no gap that needs one.

## Findings

1. **Low: "Undo" after loading a backup also drops what another tab did since then.** Steps: tab 1 runs a deck session. Tab 2 loads a backup on "My progress". Rate 9 more cards in tab 1. Press "Undo" in tab 2. The saved cards go from 50 to 2, so the 9 ratings are gone too, without a word. Needs two tabs. Possible fix: no "Undo" once the progress has changed since loading.
2. **Low, speed: `/en/test/practice` opened as the very first page** shows its main content after 2.9 s (simulated 4G, 4 times slower CPU, one run). It waits for the questions. The other four pages I measured (home, German B1, a deck, My progress) need 0.6 to 0.9 s.
3. **Documentation:** `docs/tracking-plan.md` still lists `visit_started`, `progress_exported`, and `progress_imported` as `planned`. They work.

## 1. Left open in part 1

| Case | Result |
|---|---|
| Server answers after 2 s | The page of the server |
| Server hangs, or status 500 or 503 | The stored page, after 3 s at the latest. An exam goes on after a reload. An unknown address waits for the server |
| Cache space of 1 MB | The app works, no reload loop. With space again, the next visit completes the download |
| `localStorage` full | Notice on the pages, the session goes on, the backup file has the unsaved cards too. With space again, the next rating saves everything. Loading a backup shows the notice and no success message |
| Three tabs, two new versions one after the other | The two old tabs finish an exam and go on with a card session, without a reload, and also open pages for the first time. After closing all tabs: newest version, also offline |
| Backup loaded during a deck session, same and other tab | The session goes on at the same card, words already learned in the file keep their day, all else is from the file. See finding 1 |

## 2. Whole paths

TR and EN, each on phone and desktop: first question, state, practice, exam with 16 (failed), mixed deck with 2 "No", practice round, lesson, game, next day, exam with 17 (passed), review until the list is empty, two weeks later. All four gave the numbers that the rules ask for:

- Day 2: 2 cards to repeat and 10 new ones, streak 2 at the end.
- Review: the list is empty after two correct rounds.
- After two weeks: streak gone, 20 cards to repeat and 10 new, then streak 1 and 18 words learned.
- No console message, no sideways scrolling.

## Acceptance criteria of v1

"Tests" means the automated tests, "browser" my own runs here or in part 1.

| Criterion (`requirements.md`) | Result |
|---|---|
| 4.4 All 460 questions load, a state switch changes the state questions | Met (tests, validation) |
| 4.4 Exam: 33 questions, 30 and 3, no duplicates | Met (tests) |
| 4.4 Scoring and pass mark have unit tests | Met (tests; 16 and 17 in the browser) |
| 4.4 Works offline after the first load | Met in Chromium |
| 5.1 A rating sets the next day, with unit tests | Met (tests, browser) |
| 5.1 Progress survives a reload | Met (tests, browser) |
| 5.2 A new lesson file appears without code changes | Met: five lessons were added this way in M3f |
| 5.2 Validation catches broken lessons | Met (tests) |
| 5.2 Lessons render correctly on mobile | Met at 375 px in Chromium |
| 5.2 Progress from before M3 survives | Met (tests, browser) |

Other requirements that matter for the launch:

| Requirement | Result |
|---|---|
| 7 First load under 2 s on 4G | Met for the pages people start on, not for practice opened directly (finding 2). Simulated, not a real phone |
| 7 Titles, sitemap, Open Graph | Met. Real link previews not testable before launch |
| 7 Backup, versioned data | Met |
| 7 Installable; Safari, Firefox, Edge | Not testable here |
| 8 Impressum and privacy page | **Not met:** still placeholders (M4-07) |
| 14 Analytics: anonymous, no storage, cannot break the app | Met with a fake server. The real project is not tried |
| 1 "Unofficial" notices | Not checked again in this round |

## 3. Analytics

Flag on, address changed to a local fake server in my copy, and PostHog's address blocked. **No request went to PostHog or any other host.**

- One complete path sent every event I expected from the plan, in the right order and with the right properties. Nothing was sent for repeated cards, opened pages, or "Undo".
- On a lesson, `tip_opened` comes before `visit_started`, as the plan allows.
- One random id per page load, a new one after a reload. No cookie, no referrer, nothing new in storage. The two PostHog flags are in every event.
- With a server that answers 500, hangs, or is gone, cards and pages work.
- A build without the flag does not contain the PostHog address.

## 4. Another browser

None is usable. Firefox is not installed. Safari refuses remote control until "Allow remote automation" is switched on in its settings, so I stopped there. The iPhone simulator is not installed. Nothing was installed or changed.

## Not tested

- Safari, Firefox, a real phone, the installed app, the share sheet, and the 7 days of Safari (D71).
- The real Vercel server and the real PostHog project.
- Lost space in the middle of an update, and a time zone change while travelling.
- An exam whose time runs out, and events for it, in the browser (only in the automated tests).
