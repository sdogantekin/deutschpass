# M4-05 UI and accessibility review, round 1

Verdict: **APPROVE**

Reviewed in a real browser (headless Chromium, my own build of the working tree on `m4-launch`): 320 to 1280px, TR and EN, light and dark, scripts delayed by 0.7 to 4 s to imitate a slow line, plus screenshots and axe.

## Must fix

None.

## Optional

1. **Tint is doubled behind the title on decks, lessons and the word game** (`src/app.css`, seen on `deck-link.tsx`, `b1-tips.tsx`, `game-box.tsx`). These links have an `::after` that covers the whole card, and both the link and the `::after` get the tint. The title then has a darker box behind it and looks like selected text; the game button is darker than other buttons. Still readable (link color on two tints: about 4.7 light, 4.9 dark, calculated). Fix: no tint on the link itself when its `::after` covers the card. Tried in the browser on a deck and a lesson with `a[data-pending][class*="after:inset-0"] { animation: none }`, placed after the rule: one even tint. The same selector also matches the game box only if the class is on the link; there it is on the parent (`[&_a]:after:inset-0`), so it needs its own handling.
2. **Footer on the exam start page: not disturbing, can stay.** It is below the screen while loading and then appears at the bottom; nothing that is being read or tapped moves. No shift at 320x568 and 375x629. Measured 0.07 to 0.10 at 390 to 430px wide, 0.04 to 0.05 at 768 and 1280px (I did not reproduce 0.13).
   Very simple fix if the score matters: `min-h-dvh` always in `with-questions.tsx`, not only while loading. Tried in my copy: shift 0 on exam, practice, results and review at four widths. Price: on short pages the footer with the "independent" notice is always below the first screen, with an empty space above it. I would leave it as it is.

## Checked and good

- **Menu:** the tapped tab looks current within about one frame to 80 ms, on slow and fast lines. `aria-current` stays on the real page until the new one is there, which is correct.
- **Tint:** starts 150 to 200 ms after the tap on home cards and rows, decks, lessons, exam row, outlined button, breadcrumb, footer links and logo. With a fast line it never appeared on any of the 15 kinds of links and buttons tried. Rounded corners are followed.
- **Nothing stays behind:** second tap on another tab, back while loading, forward, the same tab again, command-click, and a script that fails: no link stays marked and the menu shows the right tab. After a failed script the old page loads again, so the user has to tap once more.
- **Keyboard:** Enter gives the same feedback; the focus ring stays visible on the tab.
- **Contrast on a single tint (calculated):** at least 5.4 in light and dark.
- **Forced colors:** no tint there, but the menu tab still shows the change.
- **Tab icon:** clear "D" at 16 and 32px on light and dark; much better than before.
- **`/b1` mixed deck button at 320px and 200% browser text:** inside its card, whole words, no sideways scroll, TR and EN.
- **axe:** no findings on 72 page views (18 kinds of pages, TR light and EN dark, with progress at 375px and without at 1280px), on `/`, and on home while a link is tinted.

## Not tested

Real iPhone or Safari, Firefox, a real screen reader, a real slow mobile connection.
