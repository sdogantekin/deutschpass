# M2c-06: UI and accessibility check of the whole app

**Verdict: APPROVE.** Nothing must be fixed before the human tries it on the phone. All findings are suggestions.

Tested: commit 46f3942, fresh build in a separate copy, own server. "Before" is a build of 411f2ee.

## How reviewed

Chromium (Playwright) with screenshots, a fixed clock, and axe.

- **Pages and states:** 252 page views per language, in 7 setups: 320 x 568, 375 x 629 light and dark, 768 dark, 1280 light, and 200% text at 320 and 375. Not every width was run in both themes. Users: new, test only, returning, half of the day done, day done, exam running.
- **Axe:** no findings on the views it ran on. It did not run at 768px or at 320px with 200% text.
- **Main button:** at most one filled button per page. At normal text size it is always in view without scrolling. At 200% text it needs scrolling. The start pages of practice, exam, and decks have outlined buttons instead.
- **Cards:** all 360 in the mixed session at 375 x 629, TR and EN. Card and rating buttons fit, and the word is bold in every example.
- **Paths, by touch and by keyboard, TR and EN:** new visitor, first question, practice, exam with 33 answers, result, home; returning user, "Devam et", 14 cards, report, hard words round, `/b1`, more new words, home. No console errors. In the exam path the state was set by script, not in the native menu.

**Not tested:** Safari/WebKit (so not the iPhone's own browser), Firefox, a real phone, a real screen reader, the Vercel redirect of `/b1/cards`.

## Findings

All `suggestion`.

1. **`/test`, "Yanlışların ve kaydettiklerin": the number can differ from the next page.** A question that is both wrong and bookmarked counts once on `/test` but in both lists on `/test/review`. Example with the version 1 fixture: 9, then "(8)" and "(2)". Fix: show only the number of wrong answers with its name ("8 yanlış" / "8 wrong"), or no number.
2. **Report and round end still speak of a goal.** They say "Bugünkü hedefin tamam!" / "You have reached today's goal!", while home and `/b1` say "Bugünkü kartların tamam!" / "You have finished today's cards!". Fix: use the second text where no cards are left today. If the goal is reached but repeats are left, it would be wrong, so check that case.
3. **"Kart" and "kelime" are mixed for the same count.** Home: "64 / 360 kelime". Report: "Bütün destelerde çalıştığın kart: 74 / 360". The hidden text of the deck bars also says "kart". Fix: "kelime" for progress, "kart" for today's pile.
4. **Practice has several names.** The home button says "Soru çöz" / "Practice questions" after the cards are done, but "Alıştırmaya devam et" / "Continue practicing" otherwise. Both open the same page. Fix: use the second one in both cases.
5. **`/b1` and home name the same button differently.** With no session running, home says "Devam et" and `/b1` says "Başla", also when 5 of 14 cards are done. Fix: "Devam et" on `/b1` once a card is done today.
6. **320px with 200% text:** on `/test` (TR), "Cevapladığın:" runs about 10px over the edge of its box, and "Eyaletini seç" is cut in the menu. Everything else stays readable. Fix: `wrap-anywhere` and less padding in the box.

Bars, rows, and filled buttons have one style everywhere. Disclaimers are visible on every page checked, umlauts and Turkish characters are right, and the app does not look like an official site.

## Three pages with the most needless words

**1. About** (129 words TR, 160 EN, unchanged in this round). Keep the source and the two notices. Replace the first three paragraphs with two:
- TR: "Deutschpass, Alman vatandaşlığına hazırlanmak için ücretsiz bir uygulamadır. Almanya'da yaşayan ve Türkçe veya İngilizce konuşanlar için." / "Vatandaşlık testi (Einbürgerungstest) için sorular, Deutsch B1 için kelime kartları var. Pratik ipuçları yakında."
- EN: "Deutschpass is a free app to prepare for German citizenship, for Turkish and English speakers in Germany." / "It has questions for the citizenship test (Einbürgerungstest) and word cards for Deutsch B1. Practical tips are coming soon."

**2. Results.** The progress part moved here from another page, and it repeats the exam score shown above it.
- Remove "Alıştırmalarda ve bitirdiğin sınavlarda verdiğin cevaplar sayılır." / "This counts your answers in practice and in exams you have finished."
- With only one exam, remove "Sınav simülasyonları" and "Şimdiye kadar 1 sınav simülasyonu: ...".
- "Doğru cevaplar (tekrarlar dahil): 90 / 120 (%75)" becomes "Doğru: %75" / "Correct: 75%".
- "Geçmek için en az 17 doğru gerekir. Bu, gerçek testin sonucunu göstermez." becomes "Geçme sınırı: 17. Gerçek testin sonucunu göstermez." / "Pass mark: 17. This does not predict the real result."

**3. End of the hard words round.** Seven lines for one message. Keep the heading, the link, and:
- TR: "Zorlandığın 2 kelimeyi tekrar ettin. Tekrar günleri değişmedi." / "Yarın 2 kart seni bekliyor."
- EN: "You practiced the 2 hard words again. Their repeat days did not change." / "2 cards are waiting tomorrow."
- Remove "Bugünkü hedefin tamam!" and "Yarın yine gel." (already on the report or said by the line above).

## Word counts

Same script for both builds: visible words in the main area at 375px, without the back link, the state menu, closed sections, and screen reader text. Footer not counted. German question texts and translations are counted. The returning user has 120 answers, one exam, and 64 cards.

| Page | TR new | TR returning | EN new | EN returning |
|---|---|---|---|---|
| Home | 32 > 68 | 69 > 26 | 41 > 76 | 80 > 27 |
| `/test` | 88 > 35 | 144 > 35 | 123 > 43 | 187 > 37 |
| `/b1` | 35 > 65 | 48 > 73 | 47 > 63 | 54 > 74 |
| `/b1/cards` (now part of `/b1`) | 146 > gone | 148 > gone | 159 > gone | 162 > gone |
| `/b1/mixed` start | 99 > 43 | 99 > 30 | 126 > 56 | 126 > 35 |
| One deck, start | 90 > 37 | 90 > 22 | 113 > 49 | 113 > 25 |
| Practice start | 56 > 48 | 49 > 34 | 73 > 59 | 66 > 40 |
| Exam start | 70 > 52 | 75 > 50 | 94 > 72 | 103 > 69 |
| Questions with answers | 116 > 109 | 116 > 109 | 140 > 132 | 140 > 132 |
| Mistakes and bookmarks | 47 > 26 | 381 > 361 | 61 > 32 | 395 > 365 |
| Results | 9 > 10 | 334 > 361 | 14 > 19 | 347 > 383 |
| About | 129 > 129 | 129 > 129 | 160 > 160 | 160 > 160 |

- Home for new users grew because it now holds a real question with four answers and their translations.
- `/b1` grew because it took over `/b1/cards`: 181 words on two pages before, 65 on one now (TR, new user).
- Results grew because the progress part moved there. Most words on Results and Mistakes are the German questions listed.

## Old progress (fixtures of version 1 and 2)

The numbers I compared agree before and after: 32 answered questions, exam result 22 of 33, running exam at question 10 with the same time left (version 1), 2 repeats, 10 new cards, and streak of 2 days (version 2). The new pages also show the 14 started cards, 8 wrong answers, and 2 bookmarks. After rating one card, the saved data has version 3. Apart from the version, only the cards and the day count changed.
