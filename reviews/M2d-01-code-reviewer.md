# M2d-01: code review, round 1

Verdict: `APPROVE`

Reviewed: the uncommitted change on `preview-address` on top of bfea176. No blocking findings.

## Findings

1. **suggestion**, tests: four deliberate breaks were not noticed. The present code is correct.
   - `src/components/flashcards.tsx:141`: without the class `card-session`, the cards no longer fill the screen, because `root.tsx:72` and `:77` depend on this name. No test in jsdom can see the layout, but one can check that the class is there while cards are shown, and not on the start screen or the report.
   - `src/components/flashcards.tsx:63`: starting a session without `"top"`.
   - `src/components/flashcard-session.tsx:85`: the next card of a hard words round without `"top"`. The test for the scroll rules covers only a normal session.
   - `src/components/flashcard-session.tsx:177`: the visible text "You are repeating this card." never shows. Only the text for screen readers is tested.

## Checked

- **Gates:** lint, 1367 tests, `validate:content`, and build pass in my copy.
- **Dark box:** every case has a test with its texts, target, and event. In Chromium I also followed the button for a running exam, an exam whose time is over (submitted once, leads to the result), cards before and after the first of the day, no cards left, and only the test used. With only a state chosen, the user still sees the page for new users.
- **Numbers:** the rows show the same numbers as `/test`, `/test/review`, and `/b1`.
- **Loading:** in the painted frames, returning users never saw the page for new users. The catalog and the decks were not requested. Opening the page wrote nothing to storage.
- **Card session, 375 x 629:** 25 cards in each language, no scrolling at all, and the buttons never covered the card. The repeated cards and the hard words round also fit. On lower screens (375 x 553, 320 x 568) the page scrolls a little after some answers, and the next card starts at the top.
- **Focus, keys, double taps:** the focus goes to the card and then to the meaning. A double tap flips or rates once. The keys do nothing while the back link has the focus. After going back, the session continues where it was. The hard words round changed no saved cards.
- **Events:** row links send `module_selected` with `section`, once per tap, as in the tracking plan.
- **Notes:** no draft notes are left at questions and cards. Both notices are on the About page, and the independence notice is also in the footer. This fits D51 and `requirements.md`. The legal texts did not change, only the link back is new.
- **Sources:** the texts about the application say no more than `docs/sources.md` supports.
- **Leftovers:** no unused locale keys, the same keys in TR and EN, no em dashes in the texts. Nothing changed in `src/progress`, `src/b1`, `src/citizenship`, or `content`.
- **Tests:** the removed checks are only those for the draft notes. The others were adapted, not weakened.
- **Deliberate breaks:** 20 in my copy, 16 noticed. The other four are in finding 1.

# Round 2

Verdict: `APPROVE`

Reviewed: only what changed since round 1. No blocking findings.

## Findings

1. **suggestion**, `src/lib/use-today.ts:30`: no test notices if `check()` is missing when a component starts to listen. The present code is correct, but this line now matters only in one case. The day is remembered from an earlier page, midnight passes on a page that does not use the day (for example `/test`), and the user goes back to the home page. Without the line, the home page would show yesterday for up to a minute. Fix: a test in `tests/lib/use-today.test.tsx` that mounts, unmounts, moves the clock to the next day, and mounts again.

## Checked

- **Gates:** lint, 1376 tests, `validate:content`, and build pass in my copy. No unused locale keys, the same keys in TR and EN, no em dashes.
- **Round 1:** all four missing tests are there, and each notices its break.
- **Hydration:** the first render is still empty, and the browser console shows no errors. I looked at the painted frames of seven pages with normal, newer, and damaged data and with an exam whose time is over. No page showed a wrong state, only the placeholders as before.
- **Links inside the app:** from the About page, the first painted frame of the home page is already the right view, and the focus is on its heading. This holds for 14 kinds of saved data. Reading while rendering writes nothing to storage, also with damaged and newer data.
- **Midnight:** after midnight on `/test`, neither a link nor the Back button painted the old day on the home page.
- **Second tab:** a change made while the About page was open shows on the home page at once. An open home page follows changes and a cleared storage.
- **Language switch:** the view stays the right one.
- **Dark box:** all answered with and without mistakes, also when today's cards are done, and 1, 29, and 30 answers. Texts, targets, and events are tested, and I followed the buttons in Chromium. Waiting cards and a running exam still come first.
- **Rows:** the whole row is one link with one event. The last exam now stands in its row, with the right score and goal.
- **Low and wide screens** (667 x 375, 740 x 360, 640 x 375, 812 x 330, 568 x 320): the buttons never covered the card, the meaning was always in view, and nothing was wider than the screen. Longer cards scroll by up to 72px, and the next card starts at the top. 375 x 629 still does not scroll.
- **Deliberate breaks:** 13 in my copy, 12 noticed. The other one is the finding above.
