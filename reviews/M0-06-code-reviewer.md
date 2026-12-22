# M0-06 code review (round 1)

Verdict: `APPROVE`

No blocking findings. The change is small, follows D10, D11 and D14, and every changed line traces to the task or its notes.

## Checked

In a copy outside the repo, with headless Chromium on the static build (`404.html` served as status 404).

- **Gates:** `npm ci`, `lint`, `test` (52 tests) and `build` exit 0. `validate:content` does not exist yet.
- **Focus stays put:** on first load (with and without a trailing slash, and `/TR/About`), on the `/` redirect, on `/tr/zzz`, `/zzz` and `/zzz/` through `404.html`, and on a language switch, including on a not-found page and with back.
- **Focus moves to the `h1`:** after a card, footer, logo or not-found link, and on back and forward between pages. The skip link still works.
- **Scroll:** back to a scrolled home page restores the position (472px) while the heading gets focus.
- **StrictMode:** the five hook tests also pass inside `<StrictMode>`.
- **`module_selected`** (flag on): one event with the right `module` for click and Enter. Cmd click counts once. Nothing on load, reload, back, forward, hover, focus, middle click, or the header, footer and not-found links.
- **i18n and copy:** keys match in both languages, no hard-coded text, no em dashes.
- **Layout:** no horizontal scroll at 375, 768 and 1280px in TR and EN. In forced colors, only the active language has a border, and both links stay 44px high.

Not tested: Safari, Firefox, a real screen reader.

## Findings

1. `suggestion`: `src/root.tsx:53`. If the `usePageFocus()` call is removed, all 52 tests still pass, because the hook tests use their own `Shell`. Fix: in M0-08, which already covers the root shell, add one test that navigates with the real `Root` and checks the focus.
2. `suggestion`: `src/lib/use-page-focus.ts:24`. If `preventScroll` is removed, all tests still pass, but in the browser, back then lands at the top (0px instead of 472px). jsdom has no layout, so a test can only check that `focus` is called with `{ preventScroll: true }`. Add that in M0-08.
3. `suggestion`: `docs/decisions.md`, D10. The focus rule is not recorded, and it needs every page to have an `h1` that can take focus. A later page with a plain `<h1>` would silently lose the behavior. Fix: add a line to D10: pages use `PageHeading` for their `h1`, and `usePageFocus` moves focus there, except on first load and on a language switch.
4. `suggestion`: `src/routes/home.tsx:30`. Two clicks with no gap send `module_selected` twice; with a gap of 30ms or more there was one event. This is the same limit accepted for the language switcher in M0-05. I would add no code.

Already known, not from this task: `/tr/index.html` gives React error 418. It is tracked in M0-10.
