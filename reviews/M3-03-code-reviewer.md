# M3-03: code review of the list of tips and the tip page, round 1

Verdict: `CHANGES_REQUESTED`, one small blocking finding.

Reviewed: the uncommitted changes on `m3-b1-tips` on top of 2dbb7b1. Not reported, as decided: the third level "Tips" in the path.

## Findings

1. **blocking**, `src/components/tip-table.tsx:31`, `:41`, `:45` and `src/components/tip-view.tsx:137`: brackets are shown as they are in table cells and in the translation of a rule example. D54 allows them in all TR and EN texts, and `validate:content` accepts them in both places. I added a valid tip with `"[wann]?"` in a cell and "With [habe] in second place." as a translation: `validate:content` says it is valid, and the page shows the brackets. Only the test of the prerendered tips fails, so a content writer would need a code change, against the acceptance criterion in 5.2. The three pilots have no such text, but 17 more tips follow. Fix: `<MarkedText>` in both places, and brackets in both places in `tests/fixtures/tips.ts`.
2. **suggestion**, `src/components/copy-button.tsx:25`: a second copy does not restart the 3 seconds. Copied again after 2.4 seconds, "Copied" is gone about half a second later. It is also not announced again. Fix: set the result to `null` before `writeText`.
3. **suggestion**, tests: 5 of 12 deliberate breaks that matter were not noticed.
   - `lang="de"` on the phrases, the rule examples, and the two sentences of the mistake (`tip-view.tsx:132`, `:159`, `:193`)
   - `closeOldSession` on the links to decks (`tip-view.tsx:84`)
   - the order of the groups in `scripts/content-facts.ts:46`. The three pilots have the same order with and without it, so the test starts to work with more tips.
4. **suggestion**, `README.md`: it does not say how to add a tip, which section 11 of the requirements asks for. This can wait for a later M3 task. It should also say that the dev server needs a restart (D56).

## What you asked

- **`tip_opened`:** once per slug and visit. The set is outside the component and filled before `track()`, so StrictMode, a language switch, and a new mount send nothing more. An unknown slug, the list, and prerendering send nothing.
- **`phrase_copied`:** only after the browser confirms the copy, once for a double click. Both events match the tracking plan and carry only the slug.
- **Copy button:** if copying fails, the phrase is selected and the message appears. Leaving the page before the failure arrives selects nothing and gives no error. The timer is cleared on unmount.
- **Prerender and hydration:** the list and all tips are prerendered in TR and EN. No console errors with the real build in Chromium, also not with a slash at the end of the address or an unknown slug.
- **New file without code change:** a fourth file appeared in the list and got its pages, apart from finding 1.
- **List does not load tips:** correct. Rules and exercises are only in `b1-tip-*.js` (31 KB for three tips before compression), and the list does not request it.
- **`deckTitles` in `FACTS`:** reasonable. Importing `decks.ts` would load all cards for a few titles.
- **Strings, extra code:** no hard-coded text, no em dashes, nothing that is not needed.

## Checked

In a copy outside the repository: lint, `validate:content`, build, and 1581 tests pass. No overflow at 320 and 375 px on the tip pages in both languages.

# Round 2

Verdict: `APPROVE`, one suggestion.

- **The findings of round 1** are fixed: brackets are bold in table cells and in translations of examples, a second copy shows "Copied" for the full 3 seconds again, the missing tests are there, and the README says how to add a tip.
- **Table that scrolls:** in Chromium with the real build, the box is a tab stop with the name of the rule only while the table is wider than its box, and an ordinary box again afterwards. Every observer is disconnected when the page is left. The first render never has the tab stop, so there is no hydration difference and no console error.
- **Link to the phrases:** moves focus and scrolls to the heading, adds no history entry, and Back leaves the tip. The address with `#phrases`, opened directly, works too.
- **Third level in the path:** "Home › Deutsch B1 › Tips" on tip pages, unchanged on the list. The link "All tips" and its texts are gone, without leftovers.

1. **suggestion**, `tests/routes/b1-tip.test.tsx`: three things work but have no test that notices when they break: `disconnect()` in `tip-table.tsx:34`, and `preventDefault()` and `opensHere()` in the link to the phrases. The check of `router.state.location.hash` always passes, because the test router does not see a normal link. Fix: check that `fireEvent.click` returns `false`, and `true` with `metaKey`.

Checked in a copy outside the repository: lint, `validate:content`, build, and 1586 tests pass. The wording in `content/b1/tips` was not part of this round.
