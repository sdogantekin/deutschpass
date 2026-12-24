# M2c-03 UI and accessibility review, round 1

Verdict: `APPROVE`

Nothing is blocking. Please do findings 1 to 4 before the task is closed.

## How I reviewed

Fresh build of the working tree (on top of d5f6eaa) in my own copy, with Playwright (Chromium), a fixed date, and axe, in TR and EN.

- Twelve states: new, translation hidden, only a state chosen, one answer, only the test used, cards in the morning and in the middle of the day, running exam, exam whose time is over, nothing left today, first day after a break, everything started. Also a running card session.
- A right and a wrong answer at five size and theme combinations, and with 200% text.
- 320 x 568, 375 x 629, 768, 1280 px, light and dark, 200% page text at 320 and 375 px, forced colors.
- Keyboard, accessibility tree, double taps, late and failing scripts, slow connections, storage that is full, blocked, or from a newer version.

axe found nothing. No sideways scroll, except the known 4 px at 320 px with 200% text (header).

Not tested: a real iPhone or Safari, Firefox, a real screen reader.

## Findings

No `blocking` findings.

### Please do now

1. `suggestion` **After the first answer, "Alıştırmaya devam et" does not fit.** The visitor has not started any practice. They answered one question for fun, and this is the moment to pull them in. Fix, only here: "Sıradaki soru" / "Next question". It is what really happens after the tap.
2. `suggestion` **The note (open point 1): name the other requirements, and put it where it is read.** "İkisi de gerekir" alone can be read as "these two are enough", and `docs/sources.md` says that the law has more. The note also stands below the two rows, about 950 px down. Fix, not longer than now:
   - above the two rows: "Başvuru için genellikle ikisi de gerekir:" / "To apply, you usually need both:"
   - below them: "Başka şartlar ve muafiyetler de var." / "There are also other requirements and exemptions."
   - link: "Resmî bilgi: BAMF (Almanca)" / "Official information: BAMF (in German)"

   The text is about the law, so please show it to the human.
3. `suggestion` **Returning users can see an empty page for a long time.** Until the scripts are there, everything below the header is hidden, also the footer. Without a cache I measured 3.5 seconds on a fast 3G connection and 12 seconds on a slow one. If the scripts fail, the page stays empty, without the disclaimers and the legal links. Fix: show "Yükleniyor…" / "Loading…" while the view is hidden, and show the hidden content after about 10 seconds with a CSS animation, so that it is never empty for good.
4. `suggestion` **"Devam et" to the cards does not react on a slow connection.** The decks are loaded only after the tap: 4 seconds on slow 3G, without any sign. Questions react at once. Fix: load this page in advance too, as soon as the view for returning users with cards is shown. If the decks are too big for that, change the text of the button to "Yükleniyor…" / "Loading…" while the page is loading.

### Worth doing

5. `suggestion` **Small phones show too little of the answers.** At 320 x 568 in Turkish, no answer is completely in view, and at 375 x 629 two of four. A smaller `h1` in this view (1.5rem) moves the answers up by 40 to 44 px in Turkish. Then the first answer is complete at 320 px, and most of the third is visible at 375 px. In English it gains only 8 px.
6. `suggestion` **Only the test used: the same number twice.** The box says "Cevapladığın: 120 / 310 soru", and the row below "120 / 310 soru". Better in the box: "190 soru kaldı" / "190 questions left", and at 0: "Bütün soruları cevapladın!" / "You have answered all questions!".
7. `suggestion` **Middle of the day:** "9 kart seni bekliyor" and then "Kalan: 5 yeni kelime, 4 tekrar" say "left" twice. On the home page, drop "Kalan:" / "Left:".
8. `suggestion` **Progress from a newer version (old tab):** a returning user sees the page for new users, and nothing explains why. Show `StorageNotice` on the home page in this case. See open point 2.
9. `suggestion` **Taps before the scripts are ready are lost.** On a slow first visit the answers look ready, but do nothing. With finding 3 solved for returning users, this is the same moment for new ones. Not urgent.

## Open points

1. **The note:** yes, say that there are other requirements. See finding 2.
2. **An answer that cannot be saved:** saying nothing on the home page is right for a new visitor. One answer is no real loss, and a warning would spoil the first moment. The notice appears on the very next page, before the next question (I checked this). Only the "newer version" case needs the notice here (finding 8).

## Answers to the questions

- **Answer within seconds?** Yes. The question is the first thing in the box, it is short, and the answers look like buttons.
- **Clear what the app is?** Yes, from the title, "Ücretsiz, üyeliksiz, Türkçe destekli", and the question.
- **The way on after an answer?** Obvious. The result, the explanation, and the filled button are in view together at every size with normal text: at 375 px the button ends at 613 of 629 px, at 320 px at 552 of 568 px. Only its text should change (finding 1).
- **Friendly, not official?** Yes. No coat of arms, no flag, no official words, and the footer says that the site is independent. A wrong answer is said calmly, with the right one next to it.
- **Returning user, next step?** Obvious in every state: one box, one filled button, always in view.
- **Do the streak and the bars motivate?** Yes. "3 gün üst üste" is clear, and the two bars show how far one is. After a break there is no blame. "0 / 360 kelime" is a fair invitation to the second section.
- **Too much text?** No. 24 words around the question for a new user, and 18 to 27 in the views I counted for a returning one.

## Words that can still go

| Where | Now | Better |
|---|---|---|
| After the answer | "Cevabın doğru" in the answer, and again "Cevabın doğru." below it | Keep. The second one gets the focus and is read out |
| Box, middle of the day | "Kalan:" | Remove (finding 7) |
| Box, only the test used | "Cevapladığın: 120 / 310 soru" | "190 soru kaldı" (finding 6) |
| Title of the box | "Bir sınavın devam ediyor." | Keep |

Nothing else needs to go.

## What works

- The focus goes to the result after the answer, and the next Tab reaches the main button. The result is read out with the right answer: "Cevabın yanlış. Doğru cevap: Grundgesetz".
- The accessibility tree reads "Kelime kartlarıyla üst üste 3 gün" and "Vatandaşlık testi 120 / 310 soru". The bars are hidden, and the text says the same.
- Right and wrong are shown with a sign and words, also in forced colors.
- No flash of the wrong view, and no layout shift with normal text, also with late scripts.
- A double tap on an answer counts once and does not press the new button. On "Devam et" it does not show the first card's answer.
- An exam whose time is over goes to its result. A running card session goes on at the same place.
- Disclaimers: in the footer, and next to the translation and the explanation.
