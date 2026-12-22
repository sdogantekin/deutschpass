# M1-04 content verification (round 1)

Verdict: `APPROVE`

The German text of all 460 questions and 1840 answers matches the BAMF PDF character by character. There is one small suggestion about the grouping of a known difference.

I checked a frozen copy of the working tree, not the live repository, because M1-05 was in progress there.

## Checked

- **All text, by script:** I extracted the PDF again with pdfminer, from single characters and their positions, without Poppler and without the parser's code. All 1840 answers and 433 questions are identical, including umlauts, quotes, hyphens, digits, and spaces. The other 27 questions differ only by the documented exceptions: the number in gen-184 and gen-206, six caption lines, and 19 "Bild 1" to "Bild 4" lines. Only the spacing between checkbox and answer was ignored.
- **By eye:** 96 questions on 42 rendered pages, from the general part and all 16 states. This includes gen-184, gen-206, all six caption questions, gen-021, gen-209, gen-226, five of the 001 questions, gen-044, gen-052, gen-201, gen-287, wrapped lines, and quotes. 12 of the pages were chosen at random. No difference found.
- **Structure:** 300 general and 10 questions per state. Ids, state codes, numbers, and question order are correct, and the answers are in PDF order. All items have `translationStatus` "none", and there is no machine-generated text.
- **Ordinance:** I read all 173 explained differences, including the 96 gendered ones, and also compared the words of those 96 by script. No hidden change of meaning. With my own check, the other 287 questions match the ordinance (spaces ignored).
- **Second run:** the parser gives an identical file (same SHA-256).
- **`npm run validate:content`:** fails with 1 problem, `content/citizenship/questions.json is missing`. This is expected until M1-05.

## Findings

1. `suggestion`: gen-044, answer 2. It is in the group "Gendered wording", but the PDF also has a capital "Die" where the ordinance has "den" and "die" in lower case. Similar mixed cases (gen-101, gen-138, be-009) are in the group "Spelling, capital letters, or word form". Fix: move gen-044 there in `scripts/explained-differences.ts` and `docs/sources.md`. The counts become 95 and 12. The question text is correct and must stay as it is.

For M1-07: the capital "Die" in gen-044 is a slip in the PDF, like gen-201 and gen-287. The translations should not copy it.

## Not verified

- Correct answers and images: they are not in this output (M1-05, M1-06).
- I used the stored source files. Their content was not compared with the live sites.
- Lint, tests, build, and code quality were not part of this check.
