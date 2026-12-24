# M2b-03 UI and accessibility review: the mixed session, round 1

Verdict: `APPROVE`

The human can now start a mixed session with one tap, and it is the first thing on the page. No blocking findings. I recommend suggestions 1 to 3 now; I tried them in a second copy.

## How reviewed

Fresh build of my own copy on my own local server, in Playwright Chromium (headless). `/b1/cards` and `/b1/mixed` in TR and EN with eight states: first visit, due and new cards, 120 due cards, 1 new card left, 6 new cards left, goal reached, goal reached with due cards, and all cards started. Whole sessions by keyboard in both languages, also at 200% page text, and first cards by touch at 320x568, 375x629, 390x664, and 390x844. The project code is unchanged.

## As a first-time user and as a designer

| Question | Opinion |
|---|---|
| Is "Bugünün kartları" the obvious place to start? | Yes. It comes first, looks like a card, and has the only filled button. At 375x629 it is fully in view in every state. |
| Is the difference between box, goal, and decks clear? | Yes. The box says what to do now, the goal shows how far the day is, and "Ya da bir deste seç" makes the decks the other choice. |
| Is the page too full at 375x629? | No, but it is long. The box and most of the goal fill the first screen, and the decks start at 733px (TR) or 761px (EN). That is right for most users. See suggestion 4. |
| Is the only filled button right? | Yes. It gives this page one clear main action. Keep it the only one. Contrast of the label is 7.1:1 in light and 10.3:1 in dark. |
| Is the deck name on the card helpful and quiet? | Yes. It is small and muted, next to the part of speech, and helps with words like "die Miete". |

## The three known points

1. **Button below the screen at 320x568 after the goal: fix it.** Move the text "İstersen devam edebilirsin…" below the button (suggestion 1).
2. **The first flip scrolls: keep it.** It happens once per session, it brings the whole back and the ratings into view, and the top of the page with the title is useful when the user arrives. Opening the page already scrolled would hide the title that gets the focus.
3. **The box grows on load after the goal (0.044): acceptable.** It is well below 0.1, the usual limit for a good value. With suggestion 1 it is 0.035, and the button itself no longer moves.

## Suggestions

1. `suggestion`, recommended now: `mixed-cards.tsx`. **Put the text about more cards below the button.** Tried after the goal: at 320x568 the button ends at 495px (TR) and 551px (EN), so it is in view. At 375px it is at the same place as on every other day.
2. `suggestion`, recommended now: `pages.cards.mixed.start`. **"Karışık çalış" is a little unclear**, because it can also mean "work in a disorderly way". "Practice mixed cards" is also not quite natural.
   - Better, and the same words as the title of the next page: "Karışık çalışmaya başla" and "Start mixed practice". Both fit on one line at 375px.
3. `suggestion`, recommended now: `handleClick` in `mixed-cards.tsx`. **A new user who takes the main button never sees "Nasıl çalışır?".** The box starts the first card at once, so nothing has explained the four answers or why cards come back.
   - Fix: if no card was ever rated (`Object.keys(progress.cards).length === 0`), only navigate. The start screen of `/b1/mixed` already has the explanation and "Başla". It costs one more tap, only until the first card is rated. D40 says that one tap is enough, so this needs a word in D40.
4. `suggestion`, optional: `/b1/cards`. **The line "B1 sınavı için kelimeleri konu konu öğren" no longer fits**, because the main action is now mixed. Without it, everything moves up by one or two lines.

## Texts

- **"Kaldığın yerden devam et"**, **"Ya da bir deste seç"**, **"12 tekrar, 10 yeni kart"**, and **"Bütün destelerden karışık"** are natural and short.
- **The intro of `/b1/mixed`** is natural in both languages.
- **"Bir çalışmada en fazla 40 kart tekrar edilir."** is correct and clear next to "120 tekrar".
- Only the button text should change (suggestion 2).

## Results

| Check | Result |
|---|---|
| Layout | No sideways scroll and no cut text, except the known 4px at 320px with 200% text. Sideways (667x375) the box button is partly below the screen, a short scroll away. |
| Focus | Box button: the title "Karışık çalışma". The keys work at once. Rating: the next card. End: the summary. Back: the box button if the title is out of view, otherwise the title, as on the other pages. |
| A session that goes on | The box shows "Tamamlanan kart: 5 / 10." and "Kaldığın yerden devam et", and opens the same card. A language switch keeps the card and its flipped side. |
| Reload on `/b1/mixed` | Shows the start screen with what is left ("Yeni: 4"). It does not start by itself. |
| End | The old summary with one button. The box then shows that the goal is reached. |
| Double tap on the box button | Opens the first card. It is not flipped or rated. |
| Keyboard | Logical order: box, goal, decks. Every stop has the outline and none is covered, also at 200% text. |
| Screen reader (accessibility tree) | "Bugünün kartları", the numbers, "Bütün destelerden karışık", then the button. A card is read as "İsim Ev ve konut die Miete Çoğul die Mieten". |
| axe | No violations in all eight states in TR and EN, and none on `/b1/cards` in dark mode. |
| Forced colors | The box, the button, and its focus are visible in light and dark. |
| Layout shift | None on `/b1/cards` before the goal. 0.114 at 375px only when all 360 cards are started, which is rare. |

## Not checked

- Real phones, Safari, Firefox, and a real screen reader.
- The new report and the practice round (M2b-04).
