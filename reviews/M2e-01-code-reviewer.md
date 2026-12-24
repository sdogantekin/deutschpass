# M2e-01: code review, round 1

Verdict: `APPROVE`

Reviewed: the uncommitted change on `new-user-flow` on top of c6596c1, with the additions after the UI review (state line on the test page, three English texts, start pages of the cards). No blocking findings.

## Findings

1. **suggestion**, `docs/tracking-plan.md:125` and `docs/decisions.md:1160`: both still quote "How do you want to go on?". The English text is now "What would you like to do next?". Fix: use the new text in both.
2. **suggestion**, `src/i18n/locales/tr.json` and `en.json`, `pages.home.toB1`: English says "Learn B1 words", Turkish says "B1 kelimelerini dene" (try). The question title differs in the same way: "Try a question" and "Kendini dene: tek soru". Fix: use the same meaning in both languages, or keep it on purpose.
3. **suggestion**, `src/components/back-link.tsx`: `to="b1"` is now used only with `arrow`, and `to="home"` only without. So one of the two properties is enough.

## Checked

- **Gates:** lint, 1415 tests, `validate:content`, and build pass in my copy of the final state.
- **First visit, 375 x 629:** both sections end at 549px, so they are completely in view in both languages.
- **After the answer:** nothing starts by itself, also not on a later visit to practice or the mixed deck. No link is under the finger, for all four answers in both languages. A double tap on a choice opens the page of the section and nothing more.
- **Events:** each choice sends `module_selected` once, with `first_question` and the chosen module, as in the updated tracking plan.
- **Leftovers:** no unused locale keys, the same keys in TR and EN, no em dashes. `requestStart("practice")` is still needed by the main buttons on the home page and the test page.
- **Path:** on all seven pages below a section, and not on the section pages, About, or the legal pages. A running card session keeps its arrow. Both links work with a double tap and go to the right page. After Back, the focus is on the heading. A running exam stays as it is, and a running practice goes on.
- **Returning users:** in the painted frames, nobody saw the view for new users. The reserved height is 893px, and the pages I measured are 795 to 965px high.
- **Loading:** the home page requested neither the catalog nor the decks, before and after the answer. The page Deutsch B1 loads only once its link is touched.
- **Additions:** the test page shows practice, then the state, then the exam. On the start pages of the cards, the footer no longer moves while the progress loads. A card session still fits at 375 x 629 without scrolling.
- **Tests:** the cases of "Next question" now go through the page of the test. No case was lost.
- **Deliberate breaks:** 15 in my copy, 14 noticed. The other one was the CSS rule in `src/root.tsx:74`, which no test in jsdom can see. I checked it in Chromium.
