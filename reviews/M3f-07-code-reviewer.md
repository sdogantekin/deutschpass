# M3f-07 code review, round 1

**Verdict: APPROVE**

## Must-fix

None.

## Optional

1. `suggestion`, `src/components/menu.tsx:35`: on narrow phones, the link of "Vatandaşlık testi" lies on top of the tab on its left, but under the tab "Almanca" on its right. So the last few pixels of its name (about 4 at 375 px, 6 at 320 px) open "Almanca". In English, the same happens at some widths up to 375 px. A finger rarely lands exactly there. Fix: put the second `<li>` in front at the bottom, for example `tabs-bottom:nth-2:relative tabs-bottom:nth-2:z-1`. I did not try this fix.
2. `suggestion`, `docs/decisions.md`, D68: the new limit is not written down. With text of 20 px, phones from 360 to 399 px width now get the menu in the header, two by two, instead of at the bottom. Fix: one sentence with "from 20rem on, before 18rem".
3. `suggestion`, `src/app.css:47`: the changed comment line is much longer than the lines around it. Fix: wrap it.

## Checked

- **Leftovers of two lines:** none. The old alignment to the top and the old padding are gone. The normal classes that stay are for the menu in the header.
- **Height:** only `--menu-height` sets it. The menu, the room below the page, and `scroll-padding` use it. Content and padding add up to exactly 52 px, plus the border of 1 px, as before.
- **Limit 20rem:** the same in `tabs-bottom` and in the block of `.with-menu` and `scroll-padding`. No 18rem is left. In Chromium, the menu and the room for it change together at 319 and 320 px.
- **Sizes, in Chromium:** 320 to 767 px, text of 16, 18, 20, 24, and 32 px, both languages. At the bottom, all names have one line, no names touch (smallest gap 7 px), and nothing scrolls sideways. Tap areas are at least 80 x 52 px.
- **Focus ring:** it is on the inner `<span>` at the bottom and on the link elsewhere. Never on both (outside the bottom menu, only read in the code).
- **`isDayDone`:** right. A card was rated today, and nothing is left in all decks. The same result as before.
- **Changed test:** it still proves that no deck comes twice while another one waits. `Math.min(DECKS.length, 10)` is right, because two sessions of 5 cards reach at most 10 decks.
- **Gates in my copy, with the content of the last commit:** lint and build pass, and the tests of the menu, the flashcards, and the B1 pages.

Not tried: a real phone, Safari, the new decks.

# Round 2 (last round of M3f)

**Verdict: APPROVE**

Only the code since round 1 of this report and round 2 of M3f-02. The three suggestions of round 1 are done. No must-fix.

## Optional

1. `suggestion`, `src/routes/b1.tsx:28`: "Here a failure changes nothing" is not quite true. Chromium remembers the failed file until the page is loaded again. So if loading in advance failed and the connection is back, the first tap on a deck still fails: React Router reloads `/b1` once, and only the second tap opens the deck. Without loading in advance, the first tap would have worked. It is rare, it ends by itself, and no rating is lost. For the mixed deck, the start event would be sent twice (read in the code, not tried). Fix: say this in the comment and in D67. No change of the code is needed now.

## Checked

- **Import on `/b1`, in Chromium with files that fail (404 and 503):** the page stays as it is for 5 seconds, with no reload and no error. A tap during the failure reloads once, not in a loop. The import runs only when the progress is known, and never in the build. The cards are requested once, also after leaving the page and coming back. If the import failed, opening `/b1` again tries again.
- **`check-build.ts`:** passes, so the cards are still not part of the start of `/b1`. The build gives no warning about the import.
- **`marked-text.tsx`:** I ran the same two splits over all 13,120 strings of the decks and lessons, new ones included. No text changes, there are no nested or open brackets, and no ending is left without protection. Marked lists like "[-s, -es]" can now break between the endings, which is better than before.
- **Menu:** the whole name "Vatandaşlık testi" now opens its own page, from 320 to 767 px, with text of 16, 18, and 20 px. One line, 53 px with the border, and no names touch.
- **`progress-v4.json`:** nothing personal. The exam has the answers 0, 1, 2, 3 in turn and took 3 seconds, so a script made it.
- **New tests:** they do not depend on the number of decks or lessons. The two tests of the import cover "once" and "a failure leaves the page as it is".
- **D67, D68, headings:** they fit the code, apart from finding 1. No em dashes.
- **In my copy:** the build and 431 tests (B1 pages, components, new content, progress page) pass.

Not tried: a real phone, Safari, wider letter spacing in the menu.

Already noted for M4 in `TASKS.md`: `PrefetchPageLinks` in `test-exam.tsx`, `flashcard-summary.tsx`, and `main-link.tsx` can cause the same endless reload.
