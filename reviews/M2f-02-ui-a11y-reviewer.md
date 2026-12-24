# M2f-02: UI and accessibility review, round 1

**Verdict: APPROVE**, no blocking findings. Findings 1 and 2 should be done before the human sees the screen.

## How I reviewed

Fresh build of the uncommitted work on the branch `deck-start`, in my own copy. Playwright (Chromium) with screenshots, axe, touch and keyboard, in TR and EN. The deck "İş hayatı", the mixed deck and the B1 page in eight states: first visit, after the first session, day 5, all started, all remembered, goal reached, 50 cards due, whole deck due. Sizes: 320 x 568, 375 x 548, 375 x 629, 667 x 375, 768, 1280px, also 150% and 200% text; dark mode at 375px; forced colors for the deck. I went through three sessions up to the report, in both languages.

Not tested: a real iPhone or Safari, Firefox, a real screen reader.

## Judgement as a designer

- **First visit: a big step forward.** The page says in one sentence when the words are useful, shows real words, and has one button that says exactly what happens. No zeros and no jargon. At 375 x 629 everything ends at 445px, and it looks calm, not empty.
- **Day 5:** one bar, one line, one button. Clear at a glance.
- **Day 30:** the weakest state. When all words are started, the bar is full and never moves again, and a deck that is completely remembered gets no praise (finding 3).
- **Mixed deck:** good enough beside the others. Its first words come from three topics, which shows what "karışık" means.

## Must, before the human sees it

### 1. The report says "remembered" with two different numbers (`deck-progress.tsx`, `flashcard-summary.tsx`)

After a session, the same page shows "16 Remembered" and below it "28 / 360 words, 6 remembered". In Turkish: "16 Hatırladın" and "6 tanesi aklında". The first is about this session, the second about words remembered several times, but nobody can know that. It looks like a mistake.

Use another word for the long-term number:

| | Now | Better |
|---|---|---|
| TR | 18 / 40 kelime, 6 tanesi aklında | 18 / 40 kelime, 6 tanesini öğrendin |
| EN | 18 / 40 words, 6 remembered | 18 / 40 words, 6 learned |

For screen readers: "40 kelimeden 18 tanesine başladın, 6 tanesini öğrendin." / "You have started 18 of 40 words and learned 6."

### 2. The first words look like buttons (`flashcard-start.tsx`)

White boxes with rounded corners, a shadow and bold text look like things to tap, and nothing happens on a tap. In forced colors, the boxes disappear completely.

Smallest fix: no box and no shadow, but one word per line with a thin line between them, like "Zorlandığın kelimeler" in the report. That reads as a list, fills the page with content, and is a pattern the app already has.

## Nice to have

### 3. Day 30

- **All words learned:** heading "Bu destedeki bütün kelimeleri öğrendin!" / "You have learned all the words in this deck!" instead of "Bugünlük bu kadar" / "Done for today".
- **Bar:** a darker part for the learned words inside the bar. Then it still moves after all words are started. The line below already explains both numbers, so no legend is needed.

### 4. 50 cards due

"Bir seferde en fazla 40 tekrar." stands directly above "50 kart çalış". The 10 new words explain the difference, but the page does not say so. Drop the sentence and say it in the button: "40 tekrar ve 10 yeni kelimeyle başla" / "Start with 40 repeats and 10 new words".

### 5. B1 page

- The box of the mixed deck still has an empty bar before the first card of the day, while the decks no longer have one. Show it from the first card on.
- "40 kelime" stands in all nine rows, so it tells nobody which deck to choose. One line under "Desteler" would do: "Her konuda 40 kelime" / "40 words in each topic". This is only true while all decks have the same size.

### 6. English texts

- "Practice 10 more new words" → "Study 10 more new words", because the other buttons say "Study".
- "The new words of today come back for repeats on later days." → "Today's new words will come back on later days."
- Description of the health deck: "A&E" is British. "the emergency room" is clearer for this audience.

The other button texts are natural in both languages.

## Home page after the first question

It makes sense. Nothing is saved. The test page shows "Cevapladığın: 0 / 300 soru" and "Alıştırmaya başla", and the B1 page looks like a first visit. Back on the home page, the visitor sees the first view again, with the question unanswered. That fits "a try".

## Checked and fine

- **axe:** nothing on the deck, the mixed deck and the B1 page in all eight states, or on the reports.
- **Layout shift:** solved on the deck pages, 0 with late scripts (it was up to 0.175). On the B1 page 0.026 or less.
- **Large text:** no sideways scroll, only the known 4px at 320px with 200%. With 200%, the sticky button covers part of the text at first, but everything can be scrolled into view.
- **320 x 568:** everything up to the button is in view on the first visit (it ends at 489px).
- **Keyboard and screen reader:** the order is path, button, footer. The bar is hidden and replaced by a full sentence. After a session, the focus is on "Çalışma bitti".
- **Dark mode:** readable.
