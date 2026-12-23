# M1-21 UI and accessibility review: full browser check

Verdict: `CHANGES_REQUESTED`

One blocking finding: focus after going back to a scrolled page, which is an acceptance criterion of this task. Everything else works.

## How reviewed

Production build of the frozen copy, on my own local server with Brotli.

- **Chromium:** the headless version already on this Mac.
- **WebKit:** a small temporary program that shows the site in the macOS system web view, the engine family of Safari. It covered a shorter path in Turkish at 375px: test home, practice, exam, results, review.
- **Safari itself:** not usable. `safaridriver` did not open a session within 20 seconds, and I changed no settings. Firefox is not installed.
- **axe-core:** not in `node_modules`, so I used my own script.

## What was checked

| Check | Result |
|---|---|
| 19 page states, TR and EN, light and dark, 375, 768 and 1280px (228 combinations) | No sideways scroll, no console errors. I looked at screenshots of a selection. |
| Contrast, names, heading order, landmarks, `lang`, duplicate ids, titles (same 228) | Lowest text contrast 6.36:1. No missing names, skipped headings or duplicate ids. |
| Full journey as a new user at 375px, by touch, TR and EN | Works from first visit to progress |
| Keyboard only, both languages at all three widths, about 180 Tab stops each | Study, picture dialog, practice, review, exam and results work. Every stop was in view, not covered, and had the 3px outline. |
| Exam: reload, back, forward, language switch | Question and answers stay |
| Practice: back and forward | Goes on at the same question. A reload ends the session, as decided in D24. |
| Back to a long, scrolled page | **Fails, see finding 1** |
| Pictures: gen-021, be-001, be-008 | Clear, always on white. Study and review checked in both themes; practice and exam with gen-021 only. All 43 picture files load and have TR and EN descriptions. |
| 200% text (doubled root font size) at 375 and 1280px, 11 pages, TR and EN | No sideways scroll |
| Pages opened directly, wrong addresses | Correct page, or a clear "not found" page |
| Disclaimers, em dashes, wrong language, official look | Both disclaimers on every page, no em dashes, no text in the wrong language, does not look official |
| Words | "Kaydetmek" for bookmarks, "işaretlemek" for flags, and "sen" are used consistently |

## Blocking

1. `blocking`: `src/lib/use-page-focus.ts`. **After Back, the focus is far outside the visible area, and the next Tab throws the user to the top.**
   - Scenario: on the test home, scroll to "Tekrar", open it, go back. The page returns to the right place, but the focus is on the `h1` 861px above the screen. The next Tab jumps from 954px to 104px, to the state select. Keyboard users lose their place every time.
   - The same happens on the review page (from 2683 to 0px) and the results page (from 2105 to 248px), in both languages. WebKit also puts the focus on the hidden `h1`.
   - Fix: on back and forward (`useNavigationType() === "POP"`), if the `h1` is outside the visible area, focus the link the user left through, with `preventScroll: true`. Remember it per history entry. If it is gone, focus the first link, button or heading in view (headings need `tabIndex={-1}`). Otherwise keep the `h1`.
   - I tried focusing the old link by script on three pages: the page did not move, the link was in view with its outline, and Tab went on from there.

## Suggestions

2. `suggestion`: results page, practice summary, B1 page. **There is no link back to the test home.** The only way is the logo and then the card. On study, practice and review, the only link there is called "Eyaletini veya soruların dilini değiştir", which does not say that it leads back. Fix: the same link above the `h1` on all five test pages: "Vatandaşlık testine dön" / "Back to the citizenship test". On B1: "Ana sayfaya dön" / "Back to the home page". In a running exam it is safe, because the exam is saved.
3. `suggestion`: exam, finishing without internet. **"Bitir ve sonucu gör" leads to the browser's error page**, because the results page is not loaded yet. The attempt is saved and appears once online, but the user cannot know that. Opening a mode from the test home offline fails in the same way. The service worker in M4 should solve both. Until then, load the code of the results page when the exam starts. Please add "finish an exam offline" to the M4 checks.
4. `suggestion`: all selects, in WebKit on macOS. **They are only 25px high instead of 48px**, because the system style ignores `min-h-12`. iPhone may differ; please look at it in M1-22. Fix: `appearance-none` with an own arrow and right padding. This also solves the known arrow position.
5. `suggestion`: loading of the questions. The file is requested only after the page code has run (at 1.4 of 2.5 seconds on slow 4G). A `modulepreload` for it on the study, practice, exam, review and results pages would start it earlier. Not needed for M1.

## Load time

Question file: 583,904 bytes. Compressed: 134,748 with gzip (level 6), 118,610 with Brotli level 5. I assume Vercel is close to the latter; I did not measure it there.

Median of 3 first visits, simulated network, processor slowed down 4 times:

| Network | Home, first content | Study, first content | Study, first question visible |
|---|---|---|---|
| 9 Mbit/s, 60 ms | 0.2 s | 0.2 s | 0.9 s |
| Slow 4G: 1.6 Mbit/s, 150 ms | 0.7 s | 0.7 s | 2.5 s |
| Very slow: 0.4 Mbit/s, 400 ms | 1.8 s | 1.8 s | 7.8 s |

- A first visit loads about 150 KB (home) or 278 KB (study).
- The goal of 2 seconds is met on normal 4G. On slow 4G, the page appears in time, but the first question does not.
- The local server has no real distance, DNS or HTTPS, so real times will be somewhat longer.

## Not checked

- Safari itself, iOS Safari, Firefox, Edge, Windows, a physical phone, and a real screen reader.
- WebKit in English, at other widths, and with a real keyboard.
- State pictures of the other 15 states on screen: their files load, but I looked only at Berlin. State pictures in practice and exam.
- The text size settings of iOS and Android.
- Compression and speed on Vercel.

# Round 2

Verdict: `APPROVE`

Findings 1 to 4 are resolved. No new findings that need a change. Checked only the changes, with the same tools, against the new frozen build.

| Change | Result |
|---|---|
| Focus after Back (1) | 16 ways of leaving home, test home, study, practice, exam, results, review and About, in TR and EN at 375 and 1280px (one theme per language and width). In all 64, the scroll position stayed, and focus was in view: on the used link, or on the `h1` where it was visible. Tab went on from there. |
| Forward, and Back a second time | Focus on the `h1` of the new page, and again on the used link. Forward to a scrolled page also works. |
| Back link (2) | Same place and wording on all seven pages, 44px high. The `h1` moves down by 24px at 375px. |
| First question at 375x667 | In a running exam, it starts at 274px and its answers at 494px. In study mode, the question starts at about 400px and the first answer at about 620px, so only its beginning is in view. |
| Back link during an exam | The test home shows the running exam, and Back returns to the same question. |
| Finishing an exam offline (3) | The results page opens with the result, and the attempt is saved. |
| Selects (4) | 48px high in Chromium and WebKit, 96px with 200% text, no sideways scroll. The arrow is clear in light, dark and forced colors. |
| Nothing else broken | The phone journey works in TR and EN. So does the keyboard journey at all three widths. The automatic check of all page states at 375px found nothing new. |

Small note, no change needed: at 200% text and 375px, the closed select cuts "Mecklenburg-Vorpommern" after "Mecklenburg-". It was already cut before, a little later. The open list is drawn by the system.

Still not checked: WebKit in light mode (the Mac is set to dark, so my WebKit pictures are dark in both rounds), Safari itself, iOS, Firefox, a physical phone and a real screen reader. The selects on an iPhone still need a look in M1-22.
