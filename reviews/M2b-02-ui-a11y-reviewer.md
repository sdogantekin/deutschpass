# M2b-02 UI and accessibility review: daily goal and more new cards, round 1

Verdict: `APPROVE`

The human's problem is solved: no deck is closed any more, and the pages say so. No blocking findings. I recommend suggestions 1 to 3 now. They are small, and I tried them in a second copy.

## How reviewed

Fresh build of my own copy on my own local server, in Playwright Chromium (headless). `/b1`, `/b1/cards`, and a deck page in TR and EN with nine states: first visit, 4 / 10, goal reached, 20 / 10, goal lowered to 5, goal reached with due cards elsewhere, 3 new cards left in the deck, deck fully started, and all cards started. Layout at 320x568, 375x629, 667x375, 768 and 1280px in light and dark, and with 200% page text. The project code is unchanged.

## As a first-time user

| Question | Clear? |
|---|---|
| What is the goal? | Yes. "Bugünkü hedef: 4 / 10 yeni kart" with a bar, and the text below says that it is for all decks together. |
| Is anything blocked? | No, and it is said twice: below the bar, and on every deck page. An untouched deck also offers "10 yeni kart daha çalış" after the goal. |
| Does a deck have 40 cards, 10 of them started? | Yes. "Başladığın kart: 10 / 40" is in the list. The deck page shows 40, 30 new, 10 in learning. |
| Why do more new cards mean more repeats? | Only partly. See suggestion 2. |

## Suggestions

1. `suggestion`, recommended now: `flashcard-start.tsx`. **After the goal, two buttons look the same.** "10 yeni kart daha çalış" should stand out: it is the new offer, and the answer to "why can I not go on?". "Bütün desteleri gör" leads to the same page as the link at the top.
   - Smallest change: when extra cards are offered, show "Bütün desteleri gör" as an underlined text link, as in the summary ("Bu destenin başına dön"). Keep it as a button when there are no cards left, because it is then the only action. D41 also plans it as a quiet link in the report.
   - Tried at 320 and 375px: one clear button remains, always in view.
2. `suggestion`, recommended now: `pages.deck.done.goal`. **The text does not say that more new cards mean more repeats**, and "tekrar olarak döner" is not natural Turkish.
   - TR: "İstersen devam edebilirsin. Ne kadar çok yeni kart çalışırsan, sonraki günlerde o kadar çok kart tekrar edersin."
   - EN: "You can keep going. The more new cards you practice, the more cards you will repeat on later days."
   - It needs about one more line at 375px, which fits together with suggestion 1.
3. `suggestion`, recommended now: `daily-goal.tsx`. **In forced colors the bar always looks empty**, also at 10 / 10, because the browser removes the fill color. The text above it is right, so nothing is lost, but the two contradict each other.
   - Fix: add `forced-colors:bg-[Highlight]` to the fill. Tried in light and dark: it shows 4 / 10 and 10 / 10 correctly.
4. `suggestion`: "10 more new cards" button. At 200% text the label takes two lines and touches the border. Fix: add `py-2`, as in `button-link.tsx`.
5. `suggestion`: `pages.cards.deck.started`. "Başladığın kart: 10 / 40" is understandable. "Çalıştığın kart: 10 / 40" is more usual and matches the summary ("Çalıştığın kart sayısı").

## Turkish texts

- **Explanation on the cards page:** natural and clear. Three lines at 375px are acceptable.
- **"Çalışılıyor" and "Öğrenildi" on the deck page:** correct. "Bir kart, onu birkaç kez hatırlayana kadar…" would read a little more easily than "Çalıştığın kart, onu…". It stands below the main text, which is right, because few people need it.
- **"Bugünkü hedefin tamam!", "10 yeni kart daha çalış", "Hedefi değiştir":** natural and short.

## Results

| Check | Result |
|---|---|
| Layout | No sideways scroll and no cut text, except the known 4px at 320px with 200% text. At 375px the first deck starts at 533px (TR) and 561px (EN), so it is visible on arrival. |
| Buttons in view | The button for more cards is in the sticky bar at 320, 375, 768, and 1280px. Sideways it needs a scroll, because the bar is not sticky there. |
| Goal choice | Typing a number changes it. The text, the bar, and the start screens follow at once, and the change is in a status region. |
| Extra session | Starts with 10 new cards and counts on: 20 / 20 after the goal was raised to 20, and "20 / 10" when it stays at 10. |
| Keyboard and focus | Logical order. Every stop has the outline and none is covered, also at 200% text. Focus goes to the card, the summary, and then "Bugünkü hedefin tamam!". |
| Screen reader (accessibility tree) | The bar is hidden and the text says the same. The select is named "Hedefi değiştir". Headings go h1, h2, h3. |
| axe | No violations in all nine states in TR and EN, and none in dark mode with the goal reached. |
| Contrast of the bar | Fill to track 6.5:1 in light and 8.5:1 in dark. Outline to page 7.0:1 and 8.4:1. |
| Double taps | On a deck link and on "10 yeni kart daha çalış": no card is flipped or rated. |
| Layout shift | None on the cards page in normal use, very small on the deck page (0.02 at most). Only when all 360 cards are started does the list move up on load (0.095). |

## Not checked

- Real phones, Safari, Firefox, and a real screen reader.
- The box for the mixed session above the goal (M2b-03). It will push the decks further down, so check then that the first screen is still clear.
