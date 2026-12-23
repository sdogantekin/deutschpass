# M1-06 content verification

Verdict: `APPROVE` (round 1)

All 43 images belong to the right question, show the same pictures and numbers as the PDF, and fit the correct answer. No blocking finding.

I checked a frozen copy of the working tree. Rights and photo credits were left out, as instructed.

## Checked

- **Files (script):** exactly the 43 image questions listed in `docs/sources.md` have `image`, always `<id>.webp`. All 43 files exist, and the folder has no others. The question text is on the listed PDF page for all 43.
- **By eye, all 43:** I rendered the PDF pages myself and put each next to its image at 340 px width. Subject, colors, and numbers are the same.
- **"Bild 1" to "Bild 4" (19 questions):** every picture has the same number as in the PDF. A script also compared all 76 pictures, from left to right on the page, with the image: same content and same size to within one pixel, so nothing is cut off. The picture under `correctIndex` is right in all 19: the state's own coat of arms in the 16 state questions, the federal eagle in gen-021, the GDR emblem in gen-209, and the EU flag in gen-226.
- **Numbered maps (17):** in all 008 questions the arrow of the correct number points to the state in the question. In gen-176 the numbers 1 to 4 fit the correct answer.
- **gen-130:** the numbers and all crosses are the same as in the PDF. Ballot 1, the correct answer, is the only one with one cross in each column.
- **gen-187:** viewed at full size, with corners and edges enlarged. No white line is left, the three stripes and the emblem are complete, and the colors are right.
- **Edges:** the 37 images with a white background have a white edge on all four sides. The other five photos lose only a thin edge, and nothing of the subject.
- **Nothing extra:** no question text, answer text, caption, or logo in any image. No image has transparency, and none shows a black or wrong background.
- **`questions.json`:** compared with commit 39282bb, the only change is 43 added `image` lines. Nothing was removed or changed.
- **`npm run validate:content`:** passes. **`compare-ordinance.ts`:** 287 equal, and all other differences are explained.

## Findings

1. `suggestion`, gen-130: at 340 px the numbers, crosses, and column headings are readable, but the small print on the ballots is not. It is not needed for the answer. Fix, if wanted: let the user enlarge the image in the UI task.

## Not verified

- Real phones: I looked at the images scaled to 340 px, not in the app.
- The code quality and tests of the scripts, and a new run of `extract-images.ts`. These belong to the code review.
