# M1-13 code review, round 1

**Verdict: `APPROVE`**

No blocking findings.

## Findings

1. **suggestion**, `docs/tracking-plan.md`, events table "Navigation and settings": `state_selected` and `content_language_mode_changed` are now in the code, but their status is still `planned`. In M0 the status changed to `implemented` in the same commit as the code (M0-05, M0-06).
   - Failure scenario: the plan is the single source of truth, so a later check would treat these two events as not built.
   - Fix: set both to `implemented` before the commit.

## Checked

- **Gates**, in a separate copy: lint, 497 tests, `validate:content`, and build all pass.
- **Acceptance criteria:** met, apart from the mode links, which are a known gap until M1-14 to M1-18.
- **Hydration**, production build in headless Chrome: no console errors or exceptions on load, reload, language switch, back, `/tr/test/`, and an unknown path below `/test`. The prerendered HTML has a disabled neutral placeholder, no question, and nothing from storage.
- **Lazy loading:** the questions are a separate file (584 kB, 136 kB gzip). Only the `/test` page chunk refers to it, no HTML preloads it, and `/en` and `/en/b1` do not request it.
- **Events**, same browser, analytics on: one event per real change. None on load, reload, a click on the active mode, or a language switch (apart from `ui_language_changed`). Properties match the plan.
- **Nested layout:** `/test` and the not-found page below it work in both languages. `openApp` and `metaOf` handle child routes.
- **Tests:** 7 deliberate breaks of this change (state filter, event at load, missing notice, missing `newer` notice, sort order, default language, static import of the questions) each made at least one test fail.
- **Rules:** no hard-coded UI text, no em dashes, only `catalog.ts` imports questions, no unrelated edits.

Not checked: Safari and Firefox, and real keyboard or touch input. The browser run used scripted events.
