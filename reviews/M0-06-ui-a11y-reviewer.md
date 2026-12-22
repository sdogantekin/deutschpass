# M0-06 UI and accessibility review (round 1)

Verdict: `APPROVE`

No blocking findings. Three suggestions.

## How reviewed

Scripted checks and screenshots in the headless Chromium already installed on this Mac, against a build copied outside the repo, plus a source read.

- `/tr` and `/en`, light and dark: measured at 320, 375, 640, 768 and 1280px. I looked at 375px in all four combinations, and at one theme per language at 768px and 1280px.
- Focus: real Tab and Enter presses in Turkish at 375px, with a 700px and a 380px high window. Back was triggered with `history.back()`.
- Forced colors: emulated in Chromium, light and dark.

Not tested: a real screen reader, Safari, Firefox, a physical phone, real Windows high contrast mode, 200% text size.

## Passed

- **Cards:** the whole card is the link, at least 288x176px. No horizontal scroll or clipped text at any width. One column on phones, two equal columns from 640px. Focus shows a 3px outline around the card in both themes.
- **Contrast on the card:** light: text 16.4, muted 7.2, title 7.3. Dark: text 13.6, muted 7.5, title 9.2. The card border is faint (1.3 to 1.4), but the underlined title marks the link, so this is fine.
- **Forced colors:** fixed. Only the active language has a line under it (3px against 0px), and both links stay 44px high.
- **Look and text:** the Turkish reads naturally, characters render correctly, and nothing resembles a government site. No console errors.

## Focus after navigation

| Action | Focus goes to |
|--------|---------------|
| First load, also of `/`, `/tr/nope` and `/nope` | Not moved |
| Card or footer link | `h1` of the new page, scrolled to the top |
| Back | `h1`, with the old scroll position restored |
| Language switch, and Back over a switch | Stays on the switcher |
| Footer link to the current page | Stays on the link |
| Not-found page to home, and Back | `h1` |

After a card, the next Tab goes to the first link after the heading, as expected.

**No outline on the `h1`:** acceptable. The heading cannot be operated or reached with Tab, it is only a starting point, and the next Tab shows a clear outline.

## Findings

1. `suggestion`: home cards, "coming soon". It is clear enough to approve: each card has the label in text, it is part of the link name, and the next page repeats it. But it is the smallest, most muted text and comes last, after a description written as if the feature exists. Fix: put the label directly under the title, before the description. Screen readers then also hear it earlier.
2. `suggestion`: card link names. Each name is the title, description and label read as one, about 11 to 16 words. That is acceptable for two cards. The B1 card repeats itself: "telc Deutsch B1 telc Deutsch B1 sınavı için kelime kartları...". Fix: drop the exam name from that description, for example "Sınav için kelime kartları ve pratik ipuçları." and "Vocabulary flashcards and practical tips for the exam."
3. `suggestion`: `use-page-focus.ts`, Back to a scrolled page. After following a footer link from `/tr` and going back, the page is scrolled down again but focus is on the `h1` above the visible area, so the next Tab should jump back up to the first card. Low impact while pages are short. Look at it again when M1 adds long lists.
