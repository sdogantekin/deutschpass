# M1-05 content verification

Verdict: `APPROVE` (round 2)

All 460 correct answers match the BAMF test centre, and no finding is open.

## Round 2

- **Live check (finding 1):** closed. The orchestrator, not the producer and not I, read 34 answers on the live site in a normal browser on 2026-12-22: 18 general questions and 2 each from be, by, hb, he, mv, nw, sh, and sn. This includes gen-072, 073, 075, 130, 176, 181, and 187. I compared the reported list by script with the saved pages and with `questions.json`. All 34 point to the same answer. The wording differs from the PDF only in the known ways (image labels, gendered wording, final punctuation).
- **`docs/sources.md` (findings 2 and 3):** closed. The time-dependent answers and all groups with the same four answers are listed correctly. The new note on the state check is right: the key of entry 301 is different in all 16 states, and the 16 question images name the state.
- **No change to the data:** `questions.json` and `scripts/explained-answer-differences.ts` are the same files as in round 1. `npm run validate:content` passes.

Not verified in round 2: I did not see the live site myself, so the live check rests on the orchestrator's reading. For the other 426 questions, the match with the site rests on the pages saved the same day.

## Round 1

Verdict: `CHANGES_REQUESTED`

I found no wrong answer: in all 460 questions `correctIndex` matches the saved test centre page. The only reason for this verdict is that the live check of at least 30 questions, an acceptance criterion, could not be done. The site reset the connection on my first request, and I stopped there as instructed. No change to `questions.json` is needed.

I checked a frozen copy of the working tree. Its `questions.json` is identical to the one in the repository.

### Checked

- **All 460 answers, own script:** every page has 4 answers and exactly one marked correct, and three separate marks in the HTML agree on which one. `correctIndex` points to the same answer. The answer order is the same as in the PDF in all 460.
- **Right page for each question:** the page number, the selected entry in the site's question list, and (where present) the internal question number agree. gen-001 has no selected entry, but its page number is right. All pages share one general list, and there are 16 different state lists, one per state. Each page also has a short internal topic label. I read all 460 labels against the PDF questions: they fit, and no page is under a wrong number or state.
- **Same four answers in one section:** gen-054/060, gen-082/087, gen-117/175, gen-257/261, gen-021/130/209/226, and 001/008 of every state. The image questions are confirmed by eye. The other eight have no saved image, so I used the topic labels, for example "Vorsitz_Bundeskabinett" for gen-082 and "Staatsoberhaupt" for gen-087. All are right.
- **By eye:** all 43 saved question images against the PDF pages. Question, numbers, and subjects are the same. This includes the marked picture in gen-021, gen-209, gen-226, and all 001 questions, and the numbers in gen-130, gen-176, and all 008 maps.
- **122 explained differences:** all read. None changes the meaning of an answer or moves the correct one.
- **Plausibility:** all 460 marked answers read. None looks wrong. See finding 2 for answers that can go out of date.
- **German text:** a new parser run gives the same text for all 460. Only `correctIndex` was added. All items have `translationStatus` "none".
- **`npm run validate:content`:** passes. **`compare-ordinance.ts`:** 287 equal, and all other differences are explained.

### Findings

1. `open`: the live check is missing (0 of at least 30 questions). Fix: repeat it when the site answers again, including gen-072, 073, 075, 130, 176, 181, and 187, or let the human decide to go without it.
2. `suggestion`: `docs/sources.md` names only gen-072, gen-073, and gen-075 as time dependent. Fix: add the others.
   - **gen-075:** most urgent, likely out of date from March 2027. The president's site gives the first term as 2017 to 2022, and Art. 54 GG allows five years and one re-election.
   - **gen-072, gen-073:** still right today (bundeskanzler.de; Wikipedia: CDU/CSU 208 seats, AfD 151).
   - **by, he, rp, sl, sn 004:** 18 is still right according to the table in Wikipedia ("Aktives Wahlrecht"). I did not check the state laws.
   - **gen-213:** Destatis reports 83.2 million on 30.09.2026, and falling. 84 million is still the closest option.
   - **gen-236:** 27 is right today (EU site), but changes with a new member.
   - **gen-297:** depends on how migrants are counted. Destatis reports 2.6 million people with a Turkish immigration history, but I did not compare other countries.
   - **gen-256:** the rules differ by state, and some only require a notification (Wikipedia, "Gaststättengesetz"). The explanation in M1-07 or M1-08 should not say that a permit is needed everywhere.
3. `suggestion`: `docs/sources.md` names only gen-082 and gen-087 as having the same four answers. Fix: add the groups above. The question images of gen-082 and gen-087 that were "checked by eye" are not among the saved files, so I could not repeat that check.

### Not verified

- The live site, so also whether the saved pages still match it today.
- Question texts as images: only the 43 image questions have a saved image, so a random sample of other question images was not possible. 12 pages have the question as text; those match, except for the explained differences in gen-014 and gen-111. For the other 405 the match rests on number, answers, and topic label.
- Lint, tests, build, and code quality were not part of this check.
