# M4-10 UI and accessibility review: one way back on the phone

Verdict: **APPROVE**

Reviewed in headless Chromium with my own build of the uncommitted tree on `back-link-phone`: all 10 kinds of pages with `PagePath`, TR (light) and EN (dark), with progress and as a new user, at 320, 375, 767, 768 and 1280px, and at 320 and 375px with 200% browser text (280 page views). I also read the code of `page-path.tsx`.

## Must fix

None.

## Optional

1. **A very early tap on the link is ignored** on Practice and Mixed deck: tapped right after loading or about 0.35 s later, nothing happens; at 0.9 s it works. This looks like the existing protection against double taps on these pages, not this change. No action needed now.

## Checked and good

- **Target:** below 48rem one link, to the page above: citizenship test, German B1, or Mini lessons from a lesson. Followed in TR and EN; focus lands on the heading of the new page. From 48rem the whole path is there.
- **Tap area:** 44px high, 128 to 163px wide in TR at 375px, all of it reacts. It touches the heading without covering it.
- **Position:** the arrow lines up with the heading to 2px. No layout shift other than the footer. No sideways scroll.
- **200% text:** at 320px the name wraps to two lines, the arrow stays beside it. Readable.
- **Focus:** the ring is inside the tap area and does not cross the heading.
- **Screen reader name:** "Geri: Vatandaşlık testi" / "Back: Mini lessons"; the hidden links are not announced on the phone, and the arrow is not read.
- **axe:** no findings at 375px, both languages and themes.
- **Installed app:** nobody is stuck. Start pages have this link. Running exam and practice keep it above the question (scroll up). Cards, word game and lesson questions have their arrow. The name at the top leads home everywhere.
- **Code:** short and clear, texts through i18n, no em dashes, CSS decides, so there is no difference between server and browser output.

## Not tested

Real iPhone or Safari, the really installed app (judged from the links on each screen), a real screen reader. The result pages of the word game and of a lesson were not opened; they use the same component.
