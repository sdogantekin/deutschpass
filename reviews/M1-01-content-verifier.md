# M1-01 content verification (round 1)

Verdict: `APPROVE`

No blocking findings. The facts in `docs/sources.md` hold. There is one counting slip and a few extra traps for M1-04 and M1-05.

## Checked

With my own scripts, over all 460 questions. `validate:content` does not exist yet and was skipped.

- **Files:** all three SHA-256 values, the PDF size, 191 pages, "Stand: 07.05.2025", the modification date and the old bookmark match. The saved BAMF page links `v=23` and shows 26.05.2025. The ordinance version matches, and both ordinance files have the same question text.
- **Counts:** PDF and ordinance each have 300 general questions and 10 for each of 16 states, always with 4 answers. bb-003 is misnumbered in the ordinance, as stated.
- **Comparison:** I compared every question and answer by position and read every difference that was more than typography. The 10 questions with a change in substance are the right ones, and I found no others. The answer order is the same everywhere.
- **Images:** I looked at all 43 rendered pages. Ids, pages, kinds and image counts are correct, and the ordinance has images at the same 43 questions. The PDF holds 100 question images, each with a description.
- **Answers and topics:** nothing marks a correct answer. All text is black, there are no form fields or annotations, no answer is underlined or bold, and the checkbox character is always the same within a question. There is no topic per question.
- **Known traps:** gen-184, gen-206, gen-201 answer 4, the six caption lines, both checkbox characters and the underlining are confirmed.

## Findings

1. `suggestion`: `docs/sources.md`, difference table. gen-055, gen-181 and gen-216 are counted under "None", but the PDF has an extra caption line there, like gen-130. Fix: "None" is 281, and "Extra number or caption" is 6. The total stays 460.
2. `suggestion`: gen-287. It is listed only as a spelling or capital letter difference. The PDF has a lower-case "ihr" where the ordinance has "Ihr", which literally changes "your" to "her" or "their". It is clearly a mistake in the PDF. Fix: add it to the parser points next to gen-201, so that the German stays as in the PDF and the translations (TR and EN) use "your".
3. `suggestion`: add these points for M1-04:
   - The 19 questions with four images (gen-021, gen-209, gen-226, and 001 of every state) have a line with the labels "Bild 1" to "Bild 4" between question and answers. It is not part of the question.
   - The BAMF logo is an image on every page, and it also has a description. Skip it when extracting images.
   - Some images have a separate transparency mask, for example on pages 9, 48, 64, 78 and 85. Extracting the raw image alone can lose the transparency.
   - Quotation marks are straight in the PDF, except in gen-206. gen-052 has three dots instead of the ellipsis character. Decide whether to keep these as they are.
   - The second checkbox character is used in 10 questions: gen-059, gen-066, gen-096, gen-111, gen-118, gen-149, gen-182, gen-184, gen-206, gen-288.
   - 31 words are underlined, all in question texts: 30 times "nicht" and once "keine". The line below gen-066 is a separator, not an underline.
4. `suggestion`, for M1-05: the question text alone is not a unique key. 20 questions share their text with another one: gen-005/119, gen-026/027, gen-032/054, gen-107/110, gen-192/195/197/198/200, gen-222/223/227/229/233, and be-007/hh-007. Answer texts alone are not unique either: many image and state questions share all four (for example 003, 004, 006 and 008 of most states). Text and answers together are unique for all 460. Match by section and number, then check the answer texts.

No problem found: no question runs over a page break, no line ends in a hyphen or slash, and there are no soft hyphens or special spaces. Umlauts, "ß" and the "ç" in gen-235 are extracted correctly.

## Not verified

- I used the stored files and did not download them again, so the URLs and the retrieval date are not checked against the live sites.
- Correct answers are not part of this task (M1-05).
- I did not check the image descriptions against the images.
