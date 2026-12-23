# M1-14 UI and accessibility review (round 1)

Verdict: `APPROVE`

No blocking findings. Six suggestions. Findings 1 to 3 are the ones worth fixing before the commit.

## How reviewed

Headless Chromium already installed on this Mac, against the production build of the frozen copy, plus a read of the source.

- `/tr/test/study` and `/en/test/study`, light and dark, measured at 320, 375, 768 and 1280px with gen-021, gen-075, gen-130, gen-161, gen-268, mv-001 and mv-008. I looked at screenshots of a selection, mostly at 375px.
- All three content languages in both UI languages, no state chosen, slow and blocked question file, blocked image, 200% text size (root font size doubled), forced colors.
- Previous and Next by click and by keyboard, the image dialog by keyboard and with simulated touch.

## Passed

- **Layout:** no horizontal scroll at any width, also with 200% text at 375 and 1280px. All controls in the main area are at least 44px high. No layout shift while loading.
- **Previous and Next:** focus moves to the new question's heading, which stops 16px from the top of the screen. The next Tab goes on from there. At question 1 and 300 the unused button is disabled, and focus is not lost.
- **Correct answer:** a check mark, the words "Correct answer" / "Doğru cevap", and bold text, so not by color alone. It stays clear in forced colors.
- **Contrast:** the green is at least 6.4:1 in light and 8.5:1 in dark mode. Muted text is at least 7:1 (rounded).
- **German and translation:** German comes first, and the question is bold. The translation follows in normal weight, in answers also in a muted color. The two are easy to tell apart.
- **Headings and `lang`:** `h1`, `h2` (question), `h3` (explanation). German, Turkish and English blocks have the right `lang` in all six combinations.
- **Image dialog:** opens from the button or the picture, focus starts on "Close", Esc and "Close" both work, and focus returns to the button. Arrow keys scroll the picture, and pinching in enlarges it further.
- **Other states:** the no-state, loading and error screens are clear. Without the image, its description is shown. Going to the settings and back, or switching the language, keeps the question.
- **Texts:** gen-161 is sober and gen-075 says clearly that the answer can change. "Draft" is visible at every translation and explanation. Both disclaimers are in the footer.

## Findings

1. `suggestion`: `test-study.tsx`, `study-questions.tsx`. **On arrival, the question is almost off the screen of a phone.** At 375x667 its text starts at 551px in TR and 555px in EN, and the first answer at 737px and 741px. With 360x740 (EN) the first answer is also below the screen. This happens once per visit, because Next then jumps to the question. Fix: move "Go to question" down to the Previous and Next buttons, which saves about 70px, and drop the intro, which repeats the card on the test page and saves about 70px more.
2. `suggestion`: `question-image.tsx`, enlarged picture. **It opens too large on a phone.** The picture is 1200px wide, so a 375px screen shows about a third of the width, not even one complete ballot paper of gen-130. It cannot be pinched smaller. The files I measured are only 768 to 858px wide, so the extra size adds blur, not detail. With larger text it grows again (`w-300` is in rem). Fix: `w-[800px]`. Each of the four pictures then roughly fills one phone screen, and pinching in still works. Check the small print of gen-130 on a real phone.
3. `suggestion`: `question-image.tsx`, dark mode. The focus outline of the scroll area is gold on white, about 1.7:1, below the 3:1 that a focus outline needs. It only affects keyboard users in this one place. Fix: a dark outline color on this element in both modes, for example the light-mode red `#a3262a`.
4. `suggestion`: `question-image.tsx`. The dialog remembers its scroll position, also for a different picture. After scrolling gen-130 to 500/500 and jumping to gen-021, that picture opened at 500/500 too. Fix: `key={question.id}` on `QuestionImage`.
5. `suggestion`: `tr.json` and `en.json`, `question.draft`. Two hints per question are right, because they cover different texts, and with "German only" just the explanation has one. But they are wordy, and the second one wraps in Turkish at 375px. Fix, if wanted: one short sentence each, such as "Unofficial draft translation, not reviewed yet." and "Resmî olmayan taslak çeviri, henüz kontrol edilmedi."
6. `suggestion`: `tr.json`, `question.image`. "Resmi büyüt" and "sorunun resmi" stand near "Resmî olmayan". "Resmi" (the picture) and "resmî" (official) differ by one accent that many readers skip. Fix: "Görseli büyüt", "{{number}}. sorunun görseli", "Büyütülmüş görsel".

The rest of the Turkish and English UI text reads naturally. I did not review the translations themselves.

For information: German words inside translations and explanations, such as "(Bundespräsident)", are not marked with `lang="de"`, so a screen reader may mispronounce them. The content has no markup for this, and the full German text next to it is marked, so I do not ask for a change.

## Not checked

- A real screen reader, Safari, Firefox, Windows, and a physical phone. Touch zoom was only simulated in Chromium; iOS may behave differently inside a dialog.
- The open list of the selects, which the operating system draws.
- The text size settings of iOS and Android. Doubling the root font size only imitates them.
- All other questions. I checked seven of 460 closely, plus a few that came up in the Next and Previous tests.
