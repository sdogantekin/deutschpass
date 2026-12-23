# M2-09 UI and accessibility review: streak and progress, round 1

Verdict: `APPROVE`

No blocking findings. Four suggestions. The first one is worth doing before the commit.

## How reviewed

Finished build of my own copy on my own local server, with screenshots in Playwright Chromium (headless). `/`, `/b1`, and `/about` in TR and EN, light and dark, at 320, 375 x 629, 768, and 1280px, and with 200% text at 320, 375, and 1280px. The home page with both summaries also at 640 and 768px with 200% text.

Progress was written to localStorage for: first visit, cards due, nothing due, streak alive without a card today (with and without due cards), streak lost, streak of 1 day, only the test, only the cards, and both.

## Results

| Check | Result |
|---|---|
| Layout | No sideways scroll and no cut text, except the known 4 to 5px at 320px with 200% text. The two summaries are side by side from 640px and stacked below. Umlauts and Turkish characters are correct. |
| axe | No violations in any combination above. |
| States | Each state shows the right lines. The request to keep the streak appears only if no card was rated today and there is a card to practice. A lost streak is simply not shown. |
| Headings | Home: h1, then h2 for each card and summary. `/b1`: h1, h2. "Deutsch B1" is marked as German. |
| Link names | The link on `/b1` is named only "Kelime kartları" / "Vocabulary flashcards". The counts are separate paragraphs. The two "Continue with ..." links are clear on their own. |
| Touch targets | The whole box on `/b1` opens the decks, also at its edge. The summary links are 44px high. |
| Keyboard | Order is logical, every stop has the 3px outline. |
| Focus after Back | Home: returns to the summary link that was used, at the same scroll position, by keyboard and by click, also with 200% text. `/b1`: the h1 if the page was not scrolled (as in D10), otherwise the link. |
| Contrast | On `/b1` text is at least 6.98:1 in light and 8.37:1 in dark. Due cards are bold, but the label says it in words. |
| Forced colors | Box, links, and text are visible on `/b1` (light). |
| Layout shift | Home: the cards do not move, only the footer (at most 0.024). `/b1`: the box grows by at most 52px at 375px, which moves only the tips line and the footer (at most 0.017). The link does not move. |
| Notices | Both disclaimers are in the footer. Nothing looks like an official site. |
| About | The new text is correct in both languages, and "still being built" is gone. |

## Is "Üst üste çalıştığın gün sayısı: 3" good Turkish?

Yes. It is correct and clear, it says "days in a row" without the gaming word "seri", and it works for every number. It fits in one line at 375px. Keep it.

## Suggestions

1. `suggestion`: `/b1`, `src/components/cards-today.tsx`. **"You have no cards to repeat today" sounds like "done", even if 10 new cards are waiting.** I tested this with a lost streak, nothing due, and the full daily limit left: this sentence is the only status shown. With a living streak, "Practice a card today to keep your streak" follows directly and seems to contradict it. The code already knows whether new cards are left.
   - Fix: if nothing is due but new cards are left, say so. EN: "You have no cards to repeat today, but you can learn new ones." TR: "Bugün tekrar edilecek kartın yok, ama yeni kartlar öğrenebilirsin." Keep the present sentence if there are no new cards left either.
2. `suggestion`: `/`, `src/routes/home.tsx`, from 640px. **If only the cards were used, the B1 summary stands on the left, under the box of the citizenship test.** With both summaries, each one is under its own box. The heading names the module, so nobody is misled, but it looks misplaced.
   - Fix: put the B1 summary always in the right column from `sm` on, or accept it.
3. `suggestion`: `tr.json`, `pages.b1.keepStreak`. **"Ara vermemek için bugün de bir kart çalış" is good Turkish, but does not say that one card is enough.**
   - Fix, optional: "Ara vermemek için bugün de en az bir kart çalış." EN: "Practice at least one card today to keep your streak."
4. `suggestion`: `tr.json`, `pages.about.status`. **"kelime kartlarıyla kelime öğrenebilirsin" repeats "kelime".**
   - Fix: "Vatandaşlık testine şimdiden çalışabilir, B1 sınavı için kartlarla kelime öğrenebilirsin."

## Not checked

- Real phones, Safari or Firefox, and a real screen reader. The screen reader results come from the accessibility tree and axe.
- Behavior without a connection, and the change of the day at midnight while the page is open.
