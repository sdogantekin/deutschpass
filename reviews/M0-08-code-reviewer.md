# M0-08 code review (round 1)

Verdict: `APPROVE`

No blocking findings. The tests cover every criterion and note in the task, mostly through visible text, roles, URLs and stored values, so they should survive normal refactoring.

## Checked

In a copy outside the repo.

- **Gates:** `npm ci`, `lint`, `test` (106 tests in 13 files) and `build` exit 0. No warnings in the test output.
- **Determinism:** four shuffled runs pass, and so does a run with the analytics flag on and a German system language. Storage, `navigator.language`, environment stubs and spies are reset in every file that uses them.
- **Breaking changes:** I repeated 14, one at a time. 13 made at least one test fail: focus hook, `preventScroll`, the `/` rule, a footer disclaimer, footer links, an invented name, the explanation text, the Turkish disclaimer replaced with "x", the `lang` effect, a wrong route file, `replace` in the redirect, Ctrl clicks, and the bilingual not-found page. The other one is finding 1.
- **`tests/app.tsx`:** it reads the real `src/routes.ts` and `Root`, so it cannot drift from the route list. It does not use loaders or nested routes; there are none in M0.
- **Mocks in `tests/layout.test.tsx`:** they replace only the four framework components that need the build. They hide nothing else, but the real titles, scripts and scrolling need a browser check.
- **My earlier suggestions:** M0-06 (1 and 2) and M0-07 (1 to 3) are all covered.

## Findings

1. `suggestion`: page titles. With `pageMeta(location.pathname, "b1")` in `about.tsx`, all tests pass. The QA report lists this gap. It is an easy copy-paste mistake when M1 adds pages, and titles are a requirement (section 7). Fix: in the page table of `tests/root.test.tsx`, also call the route file's `meta` and compare the title.
2. `suggestion`: `tests/lib/use-page-focus.test.tsx`. Three of its five tests are now repeated in `tests/root.test.tsx` through the real `Root`. Only "going back" and "leaving a page without a language" are unique. Fix: move those two to `tests/root.test.tsx` and delete the file with its copy of the shell (84 lines).
3. `suggestion`: `tests/layout.test.tsx:33`. The last test replaces the whole document and does not restore it. A test added after it that renders a component fails with a confusing "unable to find an element" error (I tried it). Other files are safe, because Vitest isolates files. Fix: restore the original `<html>` element in `afterEach`, or add a comment that this test must stay last.
4. `suggestion`: `tests/routes/about-legal.test.tsx:81-82`. Changing a `<p>` to a `<div>` in the placeholder fails four tests, although users see the same page. The full-text check on line 84 already catches any extra or missing text. Fix: keep only that check.
