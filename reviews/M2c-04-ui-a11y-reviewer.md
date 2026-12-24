# M2c-04 UI and accessibility review, round 1

Verdict: `APPROVE`

Nothing is blocking. Findings 1 to 3 answer the human's own questions, so please do them before the task is closed.

## How I reviewed

Fresh build of the working tree (on top of 68e3693) in my own copy, with Playwright (Chromium), a fixed date, and axe, in TR and EN.

- `/b1` in eleven states: new user, morning, middle of the day, goal reached, 60 due, all cards started (before and after today's cards), first days after a break, Monday, Sunday, and progress from version 2. Also a running session.
- 320 x 568, 375 x 629, 768, 1280 px, light and dark, 200% page text at 320 and 375 px, forced colors.
- Start screens of a deck and of the mixed deck in five states, at 375 px in light.
- Keyboard, accessibility tree, double taps, layout shift on a slow connection.

axe found nothing. No sideways scroll, except the known 4 px at 320 px with 200% text (header).

Not tested: a real iPhone or Safari, Firefox, a real screen reader, the redirect of the old address (it needs the preview, D49).

## Findings

No `blocking` findings.

### Please do now

1. `suggestion` **"Bugün: 5 / 14 kart" with "5 yeni kelime, 4 tekrar" can be misread.** The second line is what is left, but nothing says so. In this example both lines start with 5, so it reads like "5 done, and these were the 5 new words". Fix, once the first card of the day is done: "Kalan: 5 yeni kelime, 4 tekrar" / "Left: 5 new words, 4 to repeat". Before the first card, keep the line as it is: there it explains the total.
2. `suggestion` **"3 gün" does not say what it counts.** Only screen readers get the full text. Fix, visible: "3 gün üst üste" / "3 days in a row", and for one day "1 gün" / "1 day". I tried it: one line at 375 px, also with 41 days. At 320 px it goes below the title, and the main button is still in view.
3. `suggestion` **The page never says "word cards".** A new user sees "Deutsch B1", a week, and "Karışık deste". Fix: a muted line below the `h1`, like "Einbürgerungstest" on the test page: "Kelime kartları" / "Vocabulary flashcards". It also explains what the flame and the week count. With findings 1 to 3 together, the main button ends at 471 of 629 px at 375 px, and at 543 of 568 px at 320 px.

### Worth doing

4. `suggestion` **"Bugünkü hedefin tamam!" speaks of a goal that the page no longer names.** Fix in the box: "Bugünkü kartların tamam!" / "You have finished today's cards!". On the start screen of one deck this can be wrong, because other decks may have cards left. There: "Bu deste bugünlük tamam!" / "This deck is done for today!". The report can keep its text.
5. `suggestion` **Goal line:** "Günde yeni kelime: 10" reads like a table. Better: "Her gün {{goal}} yeni kelime" / "{{goal}} new words a day". The place is fine: about 1,250 px down, below the decks, but it is changed rarely, and the box shows the number every morning.
6. `suggestion` **Forced colors: the check mark of a finished day is weak.** The green disc keeps its color, and the mark becomes black or white: contrast 3.2 on light, only 1.8 on dark. A full disc still differs from an empty one. Fix: `forced-colors:bg-[Highlight]` for the disc and `HighlightText` for the mark.
7. `suggestion` **The week breaks into two rows already at 125% text** at 375 px. `minmax(2rem,1fr)` instead of `2.25rem` keeps one row there, and the names still fit.
8. `suggestion` **English "open" for a day** (screen readers) sounds like opening hours. Better: "no cards". Turkish "boş" is fine.

## Words that can still go

| Where | Now | Better (TR / EN) |
|---|---|---|
| `/b1`, goal reached | "Bugünkü yeni kelimeler sonraki günlerde tekrar gelir." | Remove here. It stays on the start screen |
| `/b1`, more than 40 due | "Bir çalışmada en fazla 40 kart tekrar edilir." | "Bir seferde en fazla 40 tekrar." / "Up to 40 repeats at a time." |
| `/b1` and start screens | "Çeviriler henüz taslak." | "Taslak çeviriler, resmî değil" / "Draft translations, not official", the same words as in the test |
| Start screens | "Nasıl çalışır?" with its texts, every time | Only until the first card was ever rated. This saves the most |
| Start screens | "Almanca kelimeye bak, anlamını hatırla, sonra karta bas." | "Almanca kelimeye bak, anlamını hatırlamaya çalış, sonra karta bas." English is right already |
| Start screens | "Hatırlamadığın kart bu çalışmada yeniden gelir. Ne kadar kolay hatırlarsan, kart o kadar geç tekrar gelir." | "Hatırlamadığın kartlar yeniden gelir." / "Cards you did not remember come back." The rating buttons show the days |
| Start screens | "Birkaç kez hatırladığın kart “Öğrenildi” olur ve daha seyrek gelir." | "Öğrenildi: birkaç kez hatırladığın kartlar" / "Known: cards you have remembered a few times" |
| Start screen of a deck | "Kart sayısı: 40" | Remove. The list shows "20 / 40" one step before |
| Report | "Yarın yeni kartlarla devam edebilirsin." | "Yarın yeni kelimelerle devam edebilirsin." / "Come back tomorrow for new words." |

## Answers to the questions

- **How much today, how far, where to start:** yes, at a glance. One box, one bar, one filled button. For a new user the button ends at 443 of 629 px at 375 px, and at 487 of 568 px at 320 px.
- **"10 yeni kart": all or only new?** Solved in the morning: "Bugün: 14 kart", "10 yeni kelime, 4 tekrar". During the day it needs finding 1.
- **Flame and week without blame:** yes. A missed day looks exactly like a day to come. After a break the flame is simply gone, and nothing talks about it. On Monday the week starts empty, but the flame keeps the 7 days, so nothing seems lost.
- **About word cards?** Not clear to a new user. Findings 2 and 3 solve it.
- **"Yeni kelime" next to "kart":** not confusing. A card is what you work through, a word is what you learn. Only the report still says "yeni kartlar" (table).
- **"Karışık deste":** clear next to "Desteler".
- **70 cards after a break:** the number is big, but honest, and the line about 40 helps.
- **Disclaimers:** visible enough. The line is short, but the footer has the full text, and every card back has its own note.
- **Less text:** 64 visible words in Turkish for a new user, instead of about 123 on the old cards page. 42 of them are the nine deck names with their numbers and the seven days.

## What works

- The accessibility tree reads "Perşembe, bugün, çalıştın", "Bugün: 5 / 14 kart", and "Çalıştığın kart: 4 / 40" for each deck. The bars are hidden, and the text next to them says the same.
- State is never shown by color alone: a check mark, a dot with an underlined name, or an empty ring.
- Contrast: check mark 6.4 light and 9.5 dark, empty ring 7.0 in light, flame 5.2 and 4.8.
- The tab order is right, and the focus is visible everywhere. The closed goal opens with Enter, and the box follows the new number at once ("5 / 9 kart").
- A double tap on the main button or on a deck opens it once and does not show the first answer.
- Layout shift on load: 0 for a new user, at most 0.08 when all cards are started.
- "Devam et" goes back to the same card of a running session.
