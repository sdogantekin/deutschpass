# M0-08 QA report

Verdict: `APPROVE`

No application bugs found. All M0-08 criteria and notes are covered.

## Gates

- `npm run lint` and `npm run build`: exit 0.
- `npm run test`: 106 tests in 13 files pass (59 before). Three runs in a row, plus one in shuffled order, all pass.
- `validate:content` does not exist yet.

## Covered

Already covered before this task: `track()` off, on and throwing; matching locale keys; path and language helpers; plain click and keyboard on the switcher; home cards; the focus hook on its own.

Added:

- **First visit at `/`:** saved choice, Turkish browser, other browser, invalid saved values, blocked storage. The automatic choice is not saved or tracked, and it replaces `/` in the history.
- **Real `Root` with the routes from `src/routes.ts`:** shell and all six pages in both languages, not-found with and without a language, the `404.html` fallback, and a saved choice that does not override an `/en` link.
- **Focus rule through the real `Root`:** first load, redirect from `/`, navigation with `preventScroll`, language switch.
- **Footer:** both disclaimers and all three links, in both languages.
- **Disclaimers:** fixed key phrases per language, in the footer and on About.
- **Legal pages:** the full text is written out in the test, so any extra or missing text fails, also when it comes from the locale file. The test must be changed on purpose when the owner adds the real text (M4).
- **Switcher:** Ctrl, Cmd and Shift click save and track once and leave the page as it is. A middle click is not tracked.
- **`<html lang>`:** in the generated HTML, and corrected in the browser for `404.html`.

Two older tests were replaced by stricter versions: the legal page test and the redirect test.

## Proof that the tests can fail

In a copy outside the repo, I made 31 breaking changes, one at a time. 30 made at least one test fail in the final suite, including: each disclaimer removed or weakened, a footer link removed, `usePageFocus()` removed, `preventScroll` removed, the saved-choice read removed, the storage `catch` removed, an invented name (component and locale file), the explanation removed, a route removed or pointing to the wrong file, modified clicks not counted, and middle click counted.

The one that survived is the removal of the `*` route inside each language list. The top-level `*` renders the same page, so users see no difference.

## Bugs

None.

## Not covered

- Real browser behavior: actual scroll position, new tabs, layout, hydration of the real build, and status 404 on the host. The tests use jsdom. Check the last two in M0-10.
- Which title and description each route file asks for. `pageMeta` itself is tested, but a route using the wrong page key would pass.
- Whether a middle click saves the choice. The tracking plan says only that it is not counted. Today it does not save.
- Exam, SRS, storage migration and content validation: they do not exist until M1 or later.

## Update after the code review (2026-12-22)

The four suggestions in `M0-08-code-reviewer.md` were applied. There are now 104 tests in 12 files, and page titles are checked per route, so that gap above is closed.
