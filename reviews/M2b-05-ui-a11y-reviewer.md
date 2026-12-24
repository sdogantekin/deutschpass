# M2b-05 UI and accessibility review: full browser check after M2b, round 1

Verdict: `APPROVE`

No blocking findings. Two small text suggestions; the first is worth doing before the preview.

## How reviewed

Fresh production build of 6d2d154 on my own local server, in Playwright Chromium (headless), with screenshots and a fake clock. WebKit is not installed, so nothing was checked in Safari's engine.

## Suggestions

1. `suggestion`, recommended now: report, step "tomorrow". **"Yarın tekrar edilecek kart yok." is followed by "Yarın yine gel."** ("No cards to repeat tomorrow." / "Come back tomorrow."). The two lines seem to contradict each other. A new user who remembers everything on day 2 sees this. The reason to come back is new cards, but the page does not say so.
   - Fix: if nothing is due tomorrow, use one line instead of the two. TR: "Yarın yeni kartlarla devam edebilirsin." EN: "Come back tomorrow for new cards."
2. `suggestion`: `/b1`, first visit, `pages.b1.firstTime`. **"Başlamak için bir deste seç." / "Choose a deck to start." is out of date.** On the next page the main button is now the mixed session, and the decks are the second choice.
   - Fix: "Henüz hiç kart çalışmadın. Bugünün kartlarıyla başla." / "You have not practiced any cards yet. Start with today's cards."

## 1. The way of a user (375 x 629)

| Run | Result |
|---|---|
| New user, TR | Home, B1, cards, mixed session, report, practice round, end, a deck, 10 extra cards, next day: every step has one clear action. |
| Existing user, TR | Progress was made with the real M2 build (10 cards, limit 20) and opened with this build. Opening it changed nothing. The limit became the goal of 20, and the 3 due cards came first. The streak went on. |
| New user, EN | The same steps, the same numbers, and the texts fit. |

- **Numbers agree** between the box, goal, deck list, report, and `/b1`. "2 cards to repeat tomorrow" was 2 the next day.
- **Extra cards:** the goal shows "20 / 10", and the deck and the box offer 10 more.
- **Practice round:** says that it changes no dates. The number due tomorrow stayed the same.
- **Contradictions:** only the two in the suggestions.
- **On all 22 steps of each run:** no sideways scroll, no axe violations, no console errors.

## 2. All 360 cards in mixed sessions

| Size | Cards | Result |
|---|---|---|
| 375 x 629, TR and EN | 360 each | The word, the meaning, the whole card, and all buttons are in view, front and back. Nothing is covered or cut. |
| 320 x 568, TR and EN | 360 each | Word, meaning, and all buttons are in view. The bar covers the lower edge of the card. On 27 (TR) and 98 (EN) cards it also covers text, at most 38px: the draft note, and on the longest cards the edge of the line above. A short scroll shows it. |
| 768 (TR, dark) and 1280 (EN) | 80 each | Everything is in view. |
| 375 x 629, 200% page text, TR light and EN dark | 120 each | Nothing is cut. After the flip the meaning is in view, and the rating buttons need a scroll, as designed. On 13 (TR) and 19 (EN) long fronts, "Show answer" covers the last line until the user scrolls. |

## 3. Regression

| Check | Result |
|---|---|
| Pages | 14 pages in TR and EN at 320, 375, 768, and 1280px, 112 views: no console errors, no failed requests, no sideways scroll. axe at 375 and 1280px: no violations. |
| Citizenship test | Practice, bookmark, wrong answers, repeating bookmarks, and an exam with a reload in the middle work. A double click on Start answers nothing. |
| Unknown pages | Status 404 and the not-found page, also for an unknown deck, `/b1/mixed/x`, and `/b1/tips`. |
| Prerendered HTML | 7 files checked, including `/b1/mixed` in both languages: right `lang`, title, and `h1`. |
| Size of the home page | **Grew slightly:** 157.7 KB before M2b, 158.8 KB now (gzip, 17 files each), so 1 KB or 0.7%. The home page still loads no decks. The new UI texts are the likely reason. Acceptable. |
| Notices | The draft note is on the cards page, the deck start screen, and every back. Both disclaimers are in the footer. |

## Not tested

- Safari, Firefox, real phones, and a real screen reader. My server is not Vercel, so 404 and the files need a short check on the preview.
- 320, 768, and 1280px for the whole way of a user, and forced colors. The M2b-02 to M2b-04 reviews cover them in part.
