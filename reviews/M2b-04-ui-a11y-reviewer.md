# M2b-04 UI and accessibility review, round 1

Verdict: `APPROVE`

## How I reviewed

Fresh build of the working tree (on top of dd2dd34) in my own copy, with Playwright (Chromium) and axe.

- Reports with no hard word, 1, 3, only hard words, and 40, in deck and mixed sessions, with each next step, in TR and EN.
- 320 x 568, 375 x 629, 667 x 375, 768 and 1280 px, light and dark. 200% text at 375 and 320 px (large page text and large browser font). Forced colors, light and dark.
- Practice round by keyboard, a word that comes back, language switch, reload, leaving through the box and the deck link, and double taps.

axe found nothing in the states I ran it on: all reports at 375 px in light, the typical report, the report with cards left, and the revealed practice card in dark at five sizes, and the end of the round. No sideways scroll, except the known 4 px at 320 px with 200% text (header).

Not tested: a real iPhone or Safari, a real screen reader (I read the accessibility tree instead), Firefox.

## Findings

No `blocking` findings.

1. `suggestion` (the most useful one) **Report, step "more cards": two numbers that seem to disagree.** With 4 cards left today it says "Yarın 4 kart tekrar edilecek." and directly below "Bugün için hâlâ kartların var: 4 tekrar." These are the same 4 cards, and the first line is only true if the user stops now. Fix: leave out the "tomorrow" line when the step is `more_cards`, also after a practice round.
2. `suggestion` **Report with hard words: the good news is missing.** "Bugünkü hedefin tamam!" appears only if there are no hard words, or after the practice round. A user with 7 of 10 remembered who does not practice never reads that the goal is reached, or that stopping is fine. Fix: if the goal is reached, show "Bugünkü hedefin tamam!" / "You have reached today's goal!" below the heading in every report, and keep only "Yarın yine gel." / "Come back tomorrow." as the step. It is a result, not a second step. This also makes the report friendlier.
3. `suggestion` **End of the practice round: "Bu tur kaydedilmedi." / "This round was not saved."** sounds like an error. Fix: "Bu bir alıştırmaydı. Kartların tekrar günleri değişmedi." / "This was only practice. Your cards come back on the same days as before."
4. `suggestion` **"Bugün için hâlâ kartların var: 4 tekrar."** is correct but stiff. Fix: "Bugün çalışabileceğin kartlar: 4 tekrar, 10 yeni kart." / "Cards left for today: 4 to repeat, 10 new cards."
5. `suggestion` **"Çalıştığın kart: 10 / 40"** does not say what the 40 is. After a mixed session, "Karışık çalışma: 16 kart" and "Çalıştığın kart: 16 / 360" look like two results of the same session. Fix, in the report only: "Bu destede çalıştığın kart: 10 / 40" and "Bütün destelerde çalıştığın kart: 16 / 360" / "Cards practiced in this deck" and "Cards practiced in all decks".

## Answers to the questions

- **How it went, at a glance:** yes. Three numbers with words, then the hard words. Nothing depends on color.
- **One clear next step:** yes. One filled button or a bold sentence, and one quiet link.
- **Like a grade:** no. No percent, no red or green for the results. The tone is neutral, and finding 2 would make it warmer.
- **Too long at 375 x 629:** no. With 3 hard words, everything from the heading to the button is in view (button ends at 495 px in TR, 515 px in EN). At 320 x 568 it ends at 535 px. With 40 words the button stays in view and the list scrolls behind it.
- **Only practice:** clear. The line stands above the card and is read out with the first card.
- **The two buttons:** clear. There are two instead of four, and the second lines speak about this round, not about days.
- **End of the round:** it says what was done, and offers the cards that are left or "come back tomorrow". Never another round. The saved progress was identical before and after.
- **0 and 1:** "Yarın tekrar edilecek kart yok.", "Zorlandığın kelimeyi tekrar et", "1 card to repeat tomorrow." are natural. A part with 0 is left out. The heading "Zorlandığın kelimeler" above one word is fine.

## What works

- Focus goes to "Çalışma bitti", to the first practice card, and to "Alıştırma bitti". The next Tab reaches the main button, with a visible focus ring.
- The accessibility tree has each label before its number, and the headings are in order.
- Keys 1 and 2 work in the round, 3 and 4 do nothing. The hint names the right keys.
- A double tap on the last rating never pressed the new button of the report, and one on the practice button did not reveal the first answer.
- A language switch keeps the round. A reload or leaving through the box or the deck link ends it, and nothing is lost.
- With a large browser font the button is no longer sticky, so it covers nothing. With 200% page text it takes about a third to a half of a small screen, but everything can be reached.
