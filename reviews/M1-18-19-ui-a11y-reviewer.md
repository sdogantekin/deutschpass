# M1-18 and M1-19 UI and accessibility review (round 1)

Verdict: `APPROVE`

No blocking findings. Nine suggestions. Findings 1 to 4 are the ones most worth fixing before the commit.

## How reviewed

Headless Chromium already installed on this Mac, against the production build of the frozen copy, plus a read of the source.

- **Pages:** `/test/review`, `/test`, home and About, in TR and EN at 320, 375, 768 and 1280px, in light and dark mode. Each width ran in one theme per language. I measured all of them and looked at screenshots of a selection, mostly at 375px.
- **Progress:** empty, small (3 wrong, 2 bookmarks, 1 exam), large (151 wrong, 60 bookmarks, 4 exams), only bookmarks, only wrong answers, no state.
- **200% text** (browser default font size) at 320, 375 and 1280px.
- **Keyboard at 375px:** switching lists, opening an item, removing bookmarks from the end, the middle and as the last one, starting a session, and its summary.

## Suggestions

1. `suggestion`: `home-progress.tsx`. **"See all your progress" does not lead to the progress.** It opens `/test` at the top, and at 375px the progress starts at 1473px (TR) and 1525px (EN), more than two screens down. Fix, the simple way: name the link after what it does, "Vatandaşlık testine devam et" / "Continue with the citizenship test". Or keep the text and move focus and view to the progress heading once it is loaded.
2. `suggestion`: `practice-summary.tsx`, the author's question. **Yes, the summary should link to the review page.** After repeating wrong answers, people want to know what is left, and "New practice" does not tell them. Fix: always show the link as a second button below "New practice", so the app need not remember where the session started: "Yanlışlarına ve kaydettiklerine git" / "Go to your wrong answers and bookmarks".
3. `suggestion`: `tr.json` and `en.json`, `progress.accuracy`. "Doğru cevaplar: 430 / 730" right below "Cevapladığın sorular: 290 / 300" is confusing, because there are only 300 questions. The numbers are honest, but the text does not say that repeats count. Fix: "Doğru cevaplar (tekrarlar dahil): {{correct}} / {{total}} (%{{percent}})" / "Correct answers (including repeats): {{correct}} of {{total}} ({{percent}}%)".
4. `suggestion`: `review.tsx`, first sentence. The page starts with a restriction ("shows only general questions...") instead of its purpose. Fix: put this first: "Yanlış cevapladığın ve kaydettiğin soruları burada tekrar edebilirsin." / "Here you can repeat the questions you answered wrong or bookmarked." To make room, hide the line "Soru sayısı: 3" visually when there are questions (`sr-only`, keep `role="status"`), because the number is already in the chosen option.
5. `suggestion`: `review.tsx`, empty list of wrong answers. The rule about 2 correct answers comes before "You have no wrong answers", so it explains how to leave an empty list. Fix: show the rule only if `count > 0`.
6. `suggestion`: `test.tsx`, length on a phone. The order (choices, modes, progress) is right, because starting matters more than statistics. But the page is 2326px long at 375px with progress, and two parts can go:
   - "Çalışacağın sorular" / "Your questions" (136px) shows 300 and 10, and the progress repeats both numbers. Remove the section, or merge it into the progress.
   - Without any answers and exams, the progress shows zeros under three headings. One sentence is enough: "Alıştırma yaptıkça ilerlemeni burada görürsün." / "You will see your progress here once you start practicing."
7. `suggestion`: `button-link.tsx` and the Start button in `review.tsx`. At 200% text the label takes two or three lines and touches the border. Fix: add `py-2`.
8. `suggestion`: `about.source`. "Questions and answers" come from the catalog, and then "which answer is correct" comes from elsewhere, which one has to read twice. Fix:
   - TR: "Almanca sorular ve cevap seçenekleri, Federal Göç ve Mülteciler Dairesinin (BAMF) 7 Mayıs 2025 tarihli resmî soru kataloğundan alınmıştır. Doğru cevaplar, BAMF'ın çevrim içi test merkezinden alınmıştır."
   - EN: "The German questions and answer options come from the official question catalog of the Federal Office for Migration and Refugees (BAMF), version of 7 May 2025. The correct answers come from BAMF's online test centre."
9. `suggestion`: `tr.json`, `pages.test.description`. "Türkçe çevirili sorular" sounds clumsy. Fix: "Almanya vatandaşlık testi (Einbürgerungstest) için Türkçe çevirileriyle sorular, alıştırmalar ve sınav simülasyonu."

## Passed

- **Review page at a glance:** two options with their numbers, the rule, and a button that says what it starts. At 375x667 the button is in view without scrolling, also with 151 questions. With only bookmarks, that list is chosen at once.
- **Long lists:** 151 closed items make the page about 19000px long at 375px. That is acceptable, because everything important is at the top and the order follows the catalog.
- **Removing a bookmark:** focus goes to the next item, or to the previous one after the last item, always in view with a clear outline. After the only item it goes to the heading. The number is in a status line, so the change should be announced.
- **Progress and readiness:** "16,7 / 33" is not rounded up to a pass, and the text next to it on `/test` gives the pass mark and says that this is only practice and does not predict the real result. Nothing promises success. Without exams there is no average, and without answers no percentage.
- **Home:** a first-time visitor sees only the two cards. With progress, the summary comes below them, so the cards do not move. Only B1 is "coming soon".
- **About:** the source has its own heading and a link to BAMF, directly followed by "Independent and unofficial". Nothing looks like an official site.
- **No state:** the review page says that state questions are missing, right above the link to choose a state.
- **Layout:** no sideways scroll at normal text size, or at 375 and 1280px with 200% text. At 320px with 200% text it is 4 to 5px on every page, which is the known header problem. No console errors on page load, controls at least 44px high, heading order correct.
- **Language:** "sen" and "kaydetmek" are used throughout, and both languages read naturally apart from the points above. No em dashes in the new texts.

## Not checked

- A real screen reader. That the new number is announced after removing a bookmark is an expectation from the markup.
- Safari, Firefox, Windows, a physical phone, and the text size settings of iOS and Android.
- Speed of the long list on a slow phone, and a list with all 310 questions.
- The rule of 2 correct answers in a row by answering. I checked only its text.
- The BAMF link: I compared it with `docs/sources.md` but did not open it.
- Forced colors on these pages.
