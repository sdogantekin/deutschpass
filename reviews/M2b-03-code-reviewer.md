# M2b-03 code review, round 1

**Verdict: `APPROVE`**

No blocking findings. The change follows D40 and D42, and every changed line belongs to the task.

## Suggestions

1. **suggestion**, `src/routes/b1-mixed.tsx:35`: no test notices if the start on `/b1/mixed` does not mix the decks. With `ALL_CARDS` instead of `mixDecks(...)`, all 10 new cards come from the first deck, and all tests pass. The box is covered, the start screen is not. The present code is correct.
   - Fix: in the test "/b1/mixed never starts by itself...", rate the first cards after "Start" and expect them to come from different decks.

2. **suggestion**, `src/components/mixed-cards.tsx:41`: no test covers a click on the box when nothing is selected, for example because another tab was faster. Without `if (started)`, the page would still change to `/b1/mixed`, and all tests pass.
   - Fix: mock `selectCards` as in `b1-deck.test.tsx`, click the button, and expect the list page and no event.

3. **suggestion**, `docs/tracking-plan.md:75`, `:77`, `:79`, and `:247`: `mixed` as a `deck_id`, the deck of the card in `flashcard_rated`, and the maximum of 40 due cards are still marked as planned.
   - Fix: mark them as implemented when this task is done.

## Checked

- **Gates:** lint, 1136 tests, `validate:content`, and build pass in my copy.
- **Selection:** decks take turns, the deck with the fewest started cards first, then by `order`. At most 40 due cards, the ones that waited longest first. No card is there twice. A single deck gives the same cards as before, unless it has more than 40 due cards, as D40 says.
- **Starting from the box:** in Chromium with the production build and a slow network, three quick clicks started one session and made one history entry, and the first card stayed unflipped. The tests cover one start event, a running mixed session that goes on without an event, and a deck session that is replaced. The button is off while the progress is `null`.
- **Events:** `mixed` for the start and the end of the session, the card's own deck for `flashcard_rated`. They match the tracking plan.
- **Pages:** 45 pages are prerendered, with `/tr/b1/mixed` and `/en/b1/mixed`. Neither contains cards. In Chromium with saved progress, both the list and `/b1/mixed` hydrate without console errors, and `/en/b1/mixed/x` shows the not-found page.
- **Decks only on the B1 pages:** the home page and the test pages do not load the file with the decks.
- **Id "mixed":** `validateDecks` rejects such a deck.
- **Language switch, midnight, two tabs, reload:** as in the table of D40, each with a test.
- **Texts:** same keys in TR and EN, none unused, no em dashes.
- **Deliberate breaks:** 18 in my copy, 16 noticed. The other two are suggestions 1 and 2.
