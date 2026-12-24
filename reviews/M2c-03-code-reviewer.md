# M2c-03: code review, round 1

Verdict: `APPROVE`

Reviewed: the uncommitted change on `preview-address` on top of d5f6eaa. No blocking findings.

## Findings

1. **suggestion**, `src/routes/home.tsx:27`: the home page does not say when progress cannot be saved.
   - **Blocked or full storage:** acceptable. The answer still works, and "Continue practicing" leads to a page that shows the notice.
   - **Progress of a newer version** (an old open tab, or an older version deployed again): a returning user sees the page for new users and no reason for it. It looks as if everything is lost, although the data is safe. An answer there is not saved either.
   - Fix: show `StorageNotice` at the top of the home page, as the test and B1 pages do. It is empty in the normal case. D21 asks for the notice only in the test layout, so this extends it.

2. **suggestion**, tests: four breaks were not noticed. The present code is correct.
   - `src/components/main-link.tsx:29`: `prefetch="render"` also for the cards. The home page would then load all decks. This is the most important one, because the present test only checks imports.
   - `src/app.css:75`: the rule that hides the view for new users has no effect. No test in jsdom can see this, so check it in the browser in M2c-06.
   - `src/components/main-link.tsx:30`: the second click of a double click also counts, so `module_selected` could be sent twice.
   - `src/lib/start-request.ts:4`: a request for the cards also stays valid on `/b1`. The test only leaves to `/test`.

3. **suggestion**, `docs/decisions.md`, D47: it names the attribute `data-returning` and says "if saved progress exists". The code uses `data-saved`, which fits better. Fix: use that name in D47.

## Naturalization note and sources

I read § 10 StAG and the linked BAMF page today. The note does not say more than they do:

- **"You usually need both":** B1 and knowledge of the legal and social order are both required, and the test is the proof "in der Regel".
- **"There can be exemptions":** paragraphs 4, 4a, and 6 have them, and BAMF says that exceptions are possible in certain cases.
- **`docs/sources.md`** describes both pages correctly. It could also name paragraph 4a. The address in the app is the recorded one, and the page opens.

## Checked

- **Gates:** lint, 1322 tests, `validate:content`, and build pass in my copy.
- **Returning:** as in D47. A state, a bookmark, a hidden translation, or a study place alone does not count.
- **Main button:** all cases of D47 have tests. In Chromium, a running exam goes on. An exam whose time is over is submitted once and leads to its result.
- **First question:** it is saved once, with the same function as in practice. A double click, a language switch, and a reload do not save it again. If another tab saves an answer first, this tab shows the page for returning users. After an answer at 375 x 629, no link or button was under the finger, for all four answers in both languages.
- **Storage:** opening the page writes nothing, also with damaged data and with a newer version. Newer data stayed unchanged after an answer. The saved shape is the same as before.
- **Start request for cards:** one start per tap, also on a slow connection. It is dropped elsewhere, and a reload starts nothing. A running session goes on, and a practice round or a report is replaced.
- **Head script:** a fixed text without user data, with all errors caught. The key is only in `storage.ts`. There is no Content Security Policy yet, and D47 already notes the hash for M4.
- **First paint:** in the painted frames, returning users never saw the view for new users. For damaged or newer data, the view for new users follows after a hidden moment.
- **Hydration:** no errors in the test or in the browser console.
- **Loading:** the home page requested neither the questions nor the decks.
- **Numbers:** equal to `/test` and `/b1`, because they come from the same functions.
- **Shared components:** `AnswerFeedback`, `MainLink`, `Streak`, and `todayText` replace the old copies without a change in behavior.
- **Events:** as in the tracking plan, without personal data. The plan still says "planned" in some places, which is for its owner.
- **Tests:** the changed journeys now check more on the home page than before. The exam average is checked on the results page, because it left the home page.
- **Leftovers:** no unused locale keys, the same keys in TR and EN, no em dashes.
- **Deliberate breaks:** 21 in my copy, 17 noticed. The other four are in finding 2.
