# M2c-02 UI and accessibility review, round 1

Verdict: `APPROVE`

Nothing is blocking. Please decide finding 1 before the task is closed, because a feature became hard to find.

## How I reviewed

Fresh build of the working tree (on top of e666e98) in my own copy, with Playwright (Chromium) and axe, in TR and EN.

- `/test` in six states (new, state only, returning, running exam, past exams with a long state name, hidden translation): 320 x 568, 375 x 629, 768, 1280 px, light and dark, and 200% page text at 320 and 375 px.
- Practice, exam, study, review, and results: 375 px light, 320 px dark, 1280 px light, and 320 px with 200% text.
- Keyboard, accessibility tree, forced colors, slow and lost connection, double click, layout shift.

axe found nothing. No sideways scroll, except the known 4 px at 320 px with 200% text (header).

Not tested: a real iPhone or Safari, Firefox, a real screen reader.

## Findings

No `blocking` findings.

### Worth doing in M2c

1. `suggestion`, the most important: **The practice options are hard to find.** The main button starts at once, which is good. But "only state questions", "only wrong", or the order can now be reached only by starting, scrolling below the question, "Alıştırmayı bitir", and "Yeni alıştırma". Before, one tap led there. Requirement 4.3 no. 3 asks for these options. Fix: a quiet link in the box next to "Ayrıntılı sonuçlar", to `/test/practice` without `requestStart`: "Soruları kendin seç" / "Choose the questions". While a session is running, it would show that session, so this case needs a decision.
2. `suggestion` **"33" has no context for a new user.** "33 sorunun 3'ü" is the first sentence on the page, and nothing says yet that the test has 33 questions. The English "depend on your main residence" is not natural. The number to pass is missing on the page.
   - Hint: "Testteki 33 sorunun 3'ü, ana ikametinin olduğu eyaletle ilgili." / "3 of the 33 test questions are about the state of your main residence."
   - Exam row: "33 soru, 60 dakika, geçmek için 17 doğru" / "33 questions, 60 minutes, 17 correct to pass"
3. `suggestion` **"0 / 300 soru" does not say what is counted.** Fix: "Cevapladığın: 0 / 300 soru" / "Answered: 0 of 300 questions".
4. `suggestion` **Page names differ from the links.** A user who taps "Cevaplarıyla oku" lands on "Öğrenme". Use the same text for the link and the `h1`:
   - study: "Soruları cevaplarıyla oku" / "Read questions with answers"
   - review: "Yanlışların ve kaydettiklerin" / "Mistakes and bookmarks". "Yanlışlar ve kaydettiklerin" mixes two forms.
   - "Tekrar sayfasına git" / "Go to the review page" at the end of a practice then becomes "Yanlışların ve kaydettiklerin" / "Mistakes and bookmarks".
5. `suggestion` **Exam start: "Çeviriyi gizle" has nothing to hide there,** because no question is on the screen. Fix, only on this page: "Soruların çevirisini gizle" and "Soruların çevirisini göster" / "Hide the translation of the questions" and "Show the translation of the questions".
6. `suggestion` **Review without a state says "Eyaletini değiştir".** There is nothing to change yet. Fix: use "Eyaletini seç" / "Choose your state" in this case.
7. `suggestion` **Fewer words on the other pages:** see the table below.

### Small, optional

8. `suggestion` **Slow connection:** after a tap on the main button nothing changes until the next page is loaded, up to 3 seconds in my test (600 ms delay, 20 KB/s). Fix: `PrefetchPageLinks` for the practice page, as `test-exam.tsx` does for the results.
9. `suggestion` **Layout shift with "Mecklenburg-Vorpommern" at 375 px:** "Değiştir" moves to its own line when the state appears, 0.16. With the other states I tried it is 0.02, for a new user 0.08, with a running exam at most 0.08. `gap-x-2` instead of `gap-x-4` keeps one line in Turkish at 375 px, but not in English.
10. `suggestion` **New user: the state block stands very close to "Einbürgerungstest".** `mt-4` instead of `mt-2` when the select is open.

## Words on the other pages

| Page | Now | Better (TR / EN) |
|---|---|---|
| Practice start | `h2` "Sorularını seç", then "Hangi sorular?" | Hide the `h2` visually, but keep it as the focus target |
| Practice start | "Hangi sırayla?" with two options | Keep. Requirement 4.3 no. 3 asks for it. Moving it is not worth it now |
| Practice and exam start, state known | Label, hint, and select | `StateLine`, as on `/test`: "Eyaletin: Berlin", "Değiştir". Saves the most space |
| Exam start | "33 soru: 30 genel soru ve eyaletinle ilgili 3 soru." | "33 soru: 30 genel, 3 eyaletinle ilgili." / "33 questions: 30 general, 3 about your state." |
| Exam start | "60 dakika. Sayfadan çıksan veya sayfayı kapatsan da süre işler." | "60 dakika. Sayfayı kapatsan da süre işler." / "60 minutes. The time keeps running if you close the page." |
| Exam start | "Geçmek için en az 17 doğru cevap gerekir." | Keep |
| Exam start | "Sonucu ancak sınavın sonunda görürsün. O zamana kadar cevaplarını değiştirebilirsin." | "Sonucu sınavın sonunda görürsün." / "You see the result at the end." |
| Exam start | "Süre, sınavı başlatınca işler." next to the button | Keep. It takes away the fear of the button |
| Study, results, practice: under the explanation | "Resmî olmayan taslak açıklama, henüz kontrol edilmedi." | "Taslak açıklama, resmî değil" / "Draft explanation, not official", like the translation |
| Review | "Yanlış cevapladığın ve kaydettiğin soruları burada tekrar edebilirsin." | Remove. The new `h1` says it |
| Review, state known | "Burada yalnızca genel sorular ve seçtiğin eyaletin soruları gösterilir." and the link "Eyaletini değiştir" | Remove both |
| Review, no state | "Burada yalnızca genel sorular gösterilir. Eyalet sorularını da görmek için eyaletini seç." | "Eyalet sorularını da görmek için eyaletini seç." / "Choose your state to see its questions too." |
| Results | "Bu simülasyonu geçmek için 33 sorudan en az 17 tanesini doğru cevaplaman gerekir. Bu yalnızca bir alıştırmadır, gerçek testin sonucunu göstermez." | "Geçmek için en az 17 doğru gerekir. Bu, gerçek testin sonucunu göstermez." / "You need at least 17 correct answers to pass. This does not predict the real result." |

If time is short: `StateLine`, the review texts, and the explanation note first.

## Answers to the questions

- **Clear at once?** Yes. One filled button, always in view: it ends at 483 of 629 px at 375 px, and at 527 of 568 px at 320 px, for a new user.
- **Less text?** Yes. About 34 words in Turkish for a new user without the list of states, instead of about 73. For a returning user about 30.
- **What is missing?** Only the context of finding 2. The page does not say who needs the test. The note planned for the home page (M2c-03) covers that.
- **Translation at the question:** obvious. "Çeviriyi gizle" stands directly below the translation, and "Çeviriyi göster" stays below the German question. The explanation stays in the page language. The choice is kept in the other questions, in study, and after a reload.
- **Natural words:** yes, except findings 2, 4 and 5.

## What works

- "Değiştir" opens the select and moves the focus to it. It stays open after a choice with the keyboard, and the total changes from 300 to 310.
- "Çeviriyi gizle" keeps the focus on the same button.
- "Alıştırmaya devam et" goes back to a session that is still running. A double click starts only one.
- Each control has a clear name, and the state is linked to "Değiştir" as its description. Focus is visible everywhere, also in forced colors.
- Both disclaimers are in the footer, and the note about the draft is at every shown translation.
- Without a connection, a page that was not loaded yet ends in the browser's error page. This is not new, and the main button is not special here. It belongs to the offline work of section 7.
