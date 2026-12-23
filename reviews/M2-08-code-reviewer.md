# M2-08 code review, round 1

**Verdict: `CHANGES_REQUESTED`**

One blocking finding with a small fix. The rest of the change is good.

## Blocking

1. **blocking**, `src/components/double-click-guard.tsx:21` (used in `src/routes/b1-deck.tsx:30`): a double tap on a deck in the list can rate a card.
   - **When:** the user leaves a deck while a card is flipped, then opens it again from `/b1/cards` with a double tap. The deck page shows the rating buttons at once. The guard is new on this page and `lastTime` is `-Infinity`, so it does not know about the first tap. If the phone reports the second tap with `detail` 1, the case `minGapMs` was added for, that tap rates the card.
   - **Seen:** in a test, and in headless Chromium with the production build at 375 x 629. The list did not even need scrolling: "Arbeit" lies where "Good" appears. A second click with `detail` 1 after 150 ms saved `arbeit-001` in box 2. I sent that click from a script, because Chromium itself reports `detail` 2, which the guard blocks. I had no real iPhone to test.
   - **Why blocking:** the acceptance criterion says that a double tap never rates a card by accident, and a rating cannot be undone.
   - **Fix:** start the gap when the guard appears. This worked in my copy (new test, all route, component, and journey tests, lint, and types pass):

     ```ts
     // The first tap can be on the link to this page.
     useLayoutEffect(() => {
       lastTime.current = new Event("mount").timeStamp;
     }, []);
     ```

     Add a test: flip a card, go to the list, click the deck link, then click a rating, both with `detail` 1. The test pages keep a gap of 0, so nothing changes there.

## Suggestions

2. **suggestion**, `src/components/flashcard-session.tsx:49`: no test notices if `repeat ? "again" : rating` becomes `rating`. On the same day `rateCard` ignores the second rating anyway. After midnight it does not: the card is due again and would move up, against D34.
   - Fix: a test that rates Again, moves the clock past midnight, rates the repeat Easy, and expects box 1.

3. **suggestion**, `src/b1/session-view.ts:18`: the days on the buttons can be wrong if another tab has already rated the card. `rateCard` then changes nothing for Hard, Good, and Easy, but the button still promises, for example, "in 7 days". Rare, and no data is wrong.
   - Fix: accept it and say so in the comment, or show the days until the saved `due` if the card is not due.

4. **suggestion**, `src/components/flashcard-session.tsx:41`: no test notices if this `scrollIntoView` is removed, although the comment gives a reason for it.
   - Fix: check in the test that the heading is scrolled to last after a flip.

## Checked

- **Gates:** lint, 1009 tests, `validate:content`, and build pass in my copy.
- **Rating:** `flipped` is checked before `rateCard`. The page updates synchronously, so a second key press sees the next card, unflipped.
- **Events:** names, properties, order, and moments match the tracking plan, including repeats, an empty selection, a clock set back, and `is_new` read before the rating.
- **Keys:** held keys, modifiers, focus on a button or link, and the start and summary screens behave correctly.
- **400 ms rule:** it applies only to another control and only to pointer clicks. Someone who shows the answer and rates within 400 ms must tap again, which is acceptable. With the default of 0, the guard on the test pages behaves as before.
- **Session:** language switch, reload, leaving and coming back, two tabs, and unsaved storage follow D35. Midnight does too, from reading the code (see 2).
- **Pages:** all 18 deck pages are prerendered, without cards. In Chromium, a deck page and an unknown deck opened directly (with `404.html`) hydrate without console errors, and the unknown deck shows the not-found text and title. The home and test pages do not load the decks.
- **Texts:** TR and EN have the same keys and placeholders, all new keys are used, and there are no hard-coded UI texts and no em dashes. The draft hint is on the start screen and on the back of each card. The test for "Bread & butter" covers `escapeValue`.
- **Scope and size:** every change belongs to the task, and the components are small.
- **Deliberate breaks:** 21 in my copy, 19 noticed. The other two are findings 2 and 4.

---

# Round 2

**Verdict: `APPROVE`**

No blocking findings.

## Findings of round 1

| Finding | Result |
|---------|--------|
| 1, double tap on a deck link | Fixed. The same steps in Chromium with the new build no longer rate the card. The new test fails without the fix. |
| 2, repeat after midnight | Test added, and it notices the break. |
| 3, days on the buttons with two tabs | Accepted as it is. |
| 4, scroll after a flip | Test added. It notices if either of the two scroll calls is removed. |

## Suggestions

1. **suggestion**, `src/components/double-click-guard.tsx:28`: no test notices if `a` is removed from `closest("a, button, label")`. It is needed: without it, a double tap on a finished deck in the list can also hit "See all decks" and go straight back.
   - Fix: a test that opens a deck with nothing due, clicks "See all decks" at once with `detail` 1, and expects to stay on the page.
2. **suggestion**, `src/components/mark-german.tsx:3`: no test notices if "Präteritum" and "Perfekt" are removed.
   - Fix: in the test of the front of a verb, check that both words have `lang="de"`.

## Checked

- **Gates:** lint, 1014 tests, `validate:content`, and build pass in my copy.
- **Keys:** they work on the deck title, the card, and the buttons, also after coming back and after a click on the card. They do nothing on the header, the back link, or the page itself. After a language switch the user must first go back to the card, as the amended D35 implies.
- **Test pages:** their gap is still 0, so the start time of the guard has no effect there. The only difference is that the second click of a double click no longer counts on a link that did not get the first one, which is what the guard is for.
- **`mark-german.tsx`:** no text that already used it contains the two new words.
- **Other changes:** the label for the feminine form matches the amended D37, the changed texts have the same keys in TR and EN, and the event code is unchanged. How the layout looks at large text is left to `ui-a11y-reviewer`.
- **Deliberate breaks:** 10 in my copy, 8 noticed. The other two are the suggestions above.
