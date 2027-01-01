# M5-07e UI and accessibility review: rating window, sharing

Verdict: **APPROVE**

Reviewed from the code and tests of 8fa4725. No phone, no simulator, no screen reader. Widths are calculated with the system font of macOS. Lint, typecheck, and the 468 tests of the app pass here.

## Must fix

None.

## Suggestions

1. **The rating window can open over the list of states** (`use-rating.ts`). On the tab of the citizenship test the list is a sheet on the same screen, so the path does not change and the waiting goes on. Who passes an exam, goes to this tab, and opens the list within 1.5 seconds (6 with a screen reader) gets the window over it. Rare. Call `endGoodMoment()` when the list opens, as the links on Home do.
2. **Turkish text of the result:** "33 soruda 29 doğru yaptım" sounds more natural than "33 sorudan 29 doğru yaptım", and the app already says "33 soruda 17 doğru yeter". "Deneme sınavı" is also the more usual name. Proposal: "Vatandaşlık testi deneme sınavında {{total}} soruda {{score}} doğru yaptım. Sen de dene:". The human decides.

## Checked and good

- **Links on Home:** independence note, then rating and recommending, then About, legal notice, and privacy. The legal links keep a group of their own, with the same look and the same order, and stay the last thing on Home.
- **320 wide, normal text:** TR has two rows of new links and two of legal ones. EN has one or two (285 of 288 points, so it depends on the font of the phone) and two. Nothing is cut in either case.
- **Largest text:** the links stand below each other and grow until their longest word fills the line; "değerlendir" and "Recommend" stay whole.
- **Touch and names:** each at least 48 high, buttons with their visible text as the name. On an iPhone "Rate the app" is not there until the app has its number, so no dead link.
- **"Share your result":** a quiet text link below the values, above "What next", only on a passed exam. It does not compete with the main buttons.
- **Texts:** the other names and texts are natural in both languages, without em dashes. The result says that it was a practice test, so nobody takes it for the official one.
- **Rating window:** never on a result, in an exercise, or in an exam, so it does not cover the streak moment or the confetti, which are only on results. It comes on Home or the first screen of the test or B1, after 1.5 seconds, and with a screen reader after 6. Going on to another screen stops it, and so do the two links on Home. The question for the reminder goes first, and then there is no rating window.

## Still to see on a phone (M5-08)

- VoiceOver and TalkBack: after the share sheet, does the focus come back to the link? The app leaves this to the system, and the code does not show the result.
- With a screen reader, 6 seconds after coming to Home: does the window interrupt the reading, and where is the focus after closing it?
- Android: the links on Home at 320 and the largest text. "Rate the app" opens a page that does not exist until the app is in the store.
