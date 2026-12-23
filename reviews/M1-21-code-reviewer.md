# M1-21 code review: focus after Back, link back, offline finish, select

Verdict: `APPROVE`

No blocking findings. All four fixes do what the UI review asked for, and nothing goes beyond the task.

## How reviewed

- `lint`, `test` (652 tests), `validate:content` and `build` pass in my own copy, all running at the same time.
- The production build of that copy in headless Chromium at 375px: the scenarios below.
- 16 deliberate breaks of the new code, run against four test files (`root`, `test-exam`, `test`, `test-study`): 10 were caught, 6 were not. Finding 2 covers the ones that matter.

## Findings

1. `suggestion`: `src/routes/test-exam.tsx:30`. **If loading the results code fails, React Router reloads the exam page.** The code comment says so, but not what it costs. In the browser:
   - One failed request, then online again: one reload, and a practice session in progress is gone (it is only in memory, D24). The saved answers stay.
   - Internet lost after "Start", while the file is still loading: the running exam is replaced by the browser's error page. The exam is saved, but its time runs on. Without the prefetch, the user could have continued to the last question.
   - The file fails every time while the page itself loads: endless reloads (126 in 4 seconds), so no exam can be taken.

   All three need a failure of one small file just after the exam page and the questions have loaded, so this is rare and not blocking. A plain `import("./test-results").catch(...)` is **not** a replacement: I tried it. It does not reload, but finishing offline then fails, because React Router builds a separate entry file for the route.
   Fix: add this tradeoff to D22 in `docs/decisions.md`, and remove the prefetch when the service worker arrives in M4 (add it to the M4 note in `TASKS.md`).

2. `suggestion`: `tests/root.test.tsx:235`. **Two rules of the focus hook are not tested.**
   - "Only on Back and Forward": without `navigationType === "POP"` in `use-page-focus.ts:76`, all tests still pass. The test named "... and on a normal navigation" has nothing in view, so the `h1` is the only possible result. Fix: use `showOnly("a")` for the click, expect the `h1`, and only then `showOnly("none")` for Back.
   - "Only inside `<main>`": replacing `main` with `body` in line 38 also passes. Fix: a case where the used link is out of view and only another footer link is in view, expecting the `h1`.

## Checked and fine

- **Order:** `ScrollRestoration` scrolls in a layout effect, the hook runs in a normal effect afterwards. Exam, practice and study move the focus only after a click, so they do not compete with it.
- **Focus hook:**
  - Several links with the same `href`, Forward, and Cmd click (remembers that link, still a sensible place) work.
  - `replace` to the results and the redirect from `/` behave as before.
  - The skip link creates a history entry without a key. Back still landed on the right links.
  - StrictMode: a second effect run sees the same page and stops.
  - Memory: one small entry per history entry, gone after a reload.
  - After a reload and Back to the review page, the focus was on the `h1` out of view, as D10 describes.
  - I see no simpler version that keeps the required behavior.
- **Offline:** an exam finishes and shows its results, also after switching the language offline.
- **Link back:** a double click on it stops at the test home. A running exam is unchanged and no event is sent (tested). Practice continues at the same question.
- **Prerendering:** no hydration errors on the seven changed pages in both languages.
- **Select:** still a native select with its label, 48px high. The arrow is hidden from screen readers and lets clicks through.
- **Test stub:** `elementFromPoint` in `tests/setup.ts` only makes the `h1` count as in view. The new focus tests replace it. The real geometry (covered elements, the 0.1 and 0.9 points) can only be checked in a browser.
- **Project rules:** texts are in both locale files, no em dashes, no hard-coded text, no analytics or content changes.

## Not checked

- Safari, iOS, Firefox, and a real screen reader. How Safari handles a failed or offline module load is also open.
- Forced colors mode and the look of the select in dark mode (UI review).
- StrictMode by reading only, not by running it.
