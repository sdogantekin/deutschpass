# M2-07 UI and accessibility review: B1 home and deck list, round 1

Verdict: `APPROVE`

No blocking findings. Four suggestions, all about text and order.

## How reviewed

Finished build of my own copy on my own local server, in Playwright Chromium (headless). `/`, `/b1`, and `/b1/cards` in TR and EN, light and dark, at 320, 375, 768, and 1280px, with normal and 200% text. The copy had 7 decks. Progress with new, learning, known, and due cards was written to localStorage.

## Results

| Check | Result |
|---|---|
| Layout | No sideways scroll and no cut text, except the known 4 to 5px at 320px with 200% text. Umlauts and Turkish characters are correct. |
| axe | No violations on the three pages at 375 and 1280px, both languages and themes. |
| Headings | `/b1`: h1, h2. `/b1/cards`: h1, h2, then one h3 per deck. |
| Link names | A deck link is named only by its title. The counts follow as separate paragraphs in the same list item, each with its label in words. |
| Counts without color | Every number has a text label. Due cards are also bold, but nothing depends on that. |
| Touch targets | A tap anywhere in a deck box opens it. The select is 48px high, the back link 44px. |
| Keyboard | Order is logical, every stop has the 3px outline, and nothing is covered. |
| Focus after Back | Returns to the same deck link at the same scroll position, after Enter and after a click at the edge of a box. Checked at 375 and 1280px, and at 375px with 200% text. |
| Limit select | Has its label and hint. Typing a number changes it, "New cards left today" follows in a status region, and the value survives a reload and a language switch. |
| Contrast | Text at least 6.98:1 in light and 7.45:1 in dark. |
| Forced colors | Boxes, select, arrow, links, and focus are visible in light and dark. |
| States | First visit, limit used up, damaged data, newer data, and blocked storage all work. The notices for newer data and blocked storage appear. Before the progress is read, "…" is shown, with almost no layout shift. |
| Notices | The draft note is above the decks, and both disclaimers are in the footer. "Coming soon" is gone for the cards. Nothing looks like an official site. |

## Suggestions

1. `suggestion`: `/b1/cards`, `pages.cards.stages`. **"Learning" is not explained, and a beginner is not told what to do.** The text explains "New" and "Known" only. On a first visit every deck says "To repeat today: 0", which can read as "nothing to do", although 10 new cards are waiting.
   - Fix: say that a deck can be started right away and that cards between new and known are "Learning". For example: "Open a deck to start with new cards. After that, a card is in learning until you have remembered it a few times. Then it counts as known and comes back less often." TR: "Yeni kartlarla başlamak için bir deste aç. Çalıştığın kart, birkaç kez hatırlayana kadar öğreniliyor sayılır. Sonra öğrenilmiş sayılır ve daha seyrek karşına çıkar."
2. `suggestion`: `/b1/cards`, `src/routes/b1-cards.tsx`. **On a small phone no deck is visible on arrival.** At 375px the first deck starts at 633px (TR) or 661px (EN), and an iPhone 12 mini shows about 629px. The limit, which is rarely changed, comes before the main action, so a daily user scrolls every time.
   - Fix: move `NewCardLimitChoice` below the decks, or keep only the line "New cards left today" above them.
3. `suggestion`: `/tr/b1/cards`, deck counts. **"Öğreniliyor" and "Öğrenildi" look very similar** side by side in every box.
   - Fix: for example "Çalışılıyor" for learning, or "Biliniyor" for known. If you change one, change the text in suggestion 1 too.
4. `suggestion`: `tr.json`, `pages.cards.description` (search results only). **The sentence is hard to read:** "B1 sınavına" belongs to "çalış" at the very end, but reads as part of "hazırlanmış".
   - Fix: "Almanca B1 sınavı için konulara göre hazırlanmış kelime kartlarıyla çalış. Türkçe çeviriler ve örnek cümleler içerir."

## Good to know

- Without a connection, opening `/b1` from the home page shows the browser's own error page. `/test` does the same, so this is not new.

## Not checked

- Real phones, Safari or Firefox, and a real screen reader. The screen reader results come from the accessibility tree and axe.
- The opened list of the select: headless Chromium does not show it.
- The decks Freizeit and Einkaufen, which were added after I made my copy, and everything behind a deck link (M2-08).
