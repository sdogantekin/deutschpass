# M0-03 code review (round 1)

Verdict: `APPROVE`

No blocking findings. The code meets the M0-03 criteria that a code review can check, and follows D2, D3 and D9 to D12. Visual quality, contrast and dark mode are left to `ui-a11y-reviewer`.

## Checked

In a copy outside the repo: `npm ci`, `lint`, `test` (34 tests) and `build` exit 0, and all 13 planned pages are prerendered. I then opened the built site in headless Chromium, behind a small local server that imitates the Vercel settings (trailing-slash redirect, `404.html` with status 404). Real Vercel behavior is still to be confirmed in M0-10.

- **Hydration:** no console errors on the four normal page URLs opened (`/tr`, `/tr/about`, `/en/test`, `/en/b1`), nor after the `/tr/about/` redirect. Title, description and `<html lang>` were right.
- **404 fallback:** `/tr/nope`, `/en/nope/deep`, `/about` and `/nope` return 404 and hydrate without errors. The first two show the page in the URL's language inside the shell, the others show the bilingual page. Switching language and going back work there too.
- **`/` redirect:** a `tr-TR` browser goes to `/tr`; `en-US` and `de-DE` go to `/en`; a saved choice wins. It replaces the history entry. Without JavaScript, the two links remain.
- **Switcher:** Enter changes the language without a page load, keeps focus, updates `<html lang>` and saves the choice. It survives a reload.
- **Blocked storage:** with both browser storages throwing, the redirect and the switcher still work.
- **Layout width:** no horizontal scroll at 375px on the 14 URLs opened.
- **UI strings:** no hard-coded text in the components, and no em dashes.

## The two extra choices

- **`languageFromPath` ignores case:** keep it. React Router matches `/TR` to the Turkish pages, so a case-sensitive version would show them without the shell and in English. On a case-sensitive host `/TR` still returns status 404 while showing the page, which is harmless because nothing links to it.
- **English fallback for a missing key:** keep it. It is better than showing a raw key, and it does not hide mistakes: removing a key from `tr.json` failed `locales.test.ts`, and an unknown key failed type checking.

## Findings

1. `suggestion`: `vercel.json`, for M0-10. Opening `/tr/index.html` directly returned 200, then a React 418 hydration error and the not-found page, because the file was prerendered for `/tr`. Nothing links there, so the impact is small. Fix: on the preview, check whether `cleanUrls: true` redirects such URLs without breaking the 404 page. If so, add it and record it in D10.
2. `suggestion`: `src/i18n/index.ts:15`. i18next escapes inserted values by default, and React escapes them again, so an apostrophe in a value would show as an HTML code. No string uses inserted values yet. Fix: set `interpolation: { escapeValue: false }` when the first one does (probably M1).

The root shell, `not-found.tsx` and the redirect for a first-time visitor have no automated tests yet. That is M0-08's scope, so it is not a finding here.
