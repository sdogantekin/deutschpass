# M4-02 offline and install, what the user sees: UI review, round 1

**Verdict: APPROVE.** Nothing must be fixed.

## How I reviewed

Own copy and own build, served with `scripts/serve-build.ts`, in Chromium at 375 px. Start page sampled at every frame. Slow line: 50 KB per second, 400 ms delay. Without internet: one visit, then my server stopped. The worker's code was not my task.

Not tested: a real iPhone or Android phone, a really installed app (Chromium could not simulate `standalone` here; no style in the app depends on it), Safari, Firefox.

## Must-fix

None.

## Optional

1. **Browser tab icon (worth doing).** At 16 px the D is only about 6 px wide and the dots are hardly seen, because the icon keeps the margin it needs for phones. Fix: an own small icon for the tab, with the same drawing but nearly no margin, or the D alone.
2. **Slow line before everything is stored.** Main buttons say "Yükleniyor…" at once, for up to 3.2 s. The tabs of the menu, the big cards and rows on the home page, and the outlined buttons on "İlerlemem" show nothing for 1.0 to 1.9 s. It happens only at the first visit. A fix with few words: mark the tapped tab as current at once.
3. **Address that is not stored, without internet.** The user sees the browser's own error page, as decided in D69. In the installed app there is no back button there, so the user must close the app. It needs an old or wrong link, so it is rare. The stored "not found" page with its links would be friendlier.
4. **`/` for returning users on a slow line:** an empty page for about 3 s if nothing is stored yet, then the home page. Acceptable, because the installed app normally has everything stored.

## Checked and good

- **Icon B:** right choice. The D gives it a name, the dots are the logo of the app, and it does not look official.
- **Maskable icon:** safe in circle, rounded square and square. The farthest point of the drawing is 184 px from the middle, the safe circle has 205. Clear on light and dark backgrounds, also at 48 px.
- **Start page, new user:** the language choice and footer show for a moment, then the right language. `/?lang=tr` opens Turkish on a German phone, and a saved language wins over it.
- **Start page, returning user:** choice and footer never flash, and nothing jumps (no layout shift measured). If the scripts cannot be loaded, the choice appears after 10 s, so nobody stays on an empty page.
- **Way back without the browser:** all 56 Turkish pages have the menu, or a link back at the top, and the logo leads home. The lower menu stays above the home line with a simulated safe area (tested with M3f-07, unchanged).
- **Without internet:** start address, home in both languages, German B1, a deck, a lesson, exam start, progress, about and practice all open, by address and by tap, with no missing picture on them. The user notices nothing, and there is no text about it. Good.
