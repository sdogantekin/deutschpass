# M2d-01: UI and accessibility review, round 1

**Verdict: CHANGES_REQUESTED** (one blocking finding, a small fix)

## How I reviewed

Fresh build of the uncommitted work on top of bfea176, in my own copy. Playwright (Chromium) with screenshots and axe, touch and keyboard, TR and EN. Sizes: 320 x 568, 375 x 629, 768, 1280px for the home page; 320 x 454 to 768 x 1024 and landscape for the cards. Dark mode, forced colors, simulated color blindness, 200% text (root font size) and late or slow scripts on selected states. Two proposed fixes were tried in the browser only (finding 1).

Not tested: a real iPhone or Safari, Firefox, a real screen reader. I did not visit other sites myself; the comparison uses what D51 records and general knowledge.

## Judgement as a designer and first-time visitor

- **New user: clearly better.** At 375 x 629 the first screen says what this is, for whom, that it is free, and shows the question. The order is right (what, try it, why both sections matter), and each box earns its place. It is friendly and does not look official. It is solid rather than exciting: the only visual is a dark box with text.
- **Returning user: useful, but still dry.** The dark box with one button is strong, and the rows are honest. Below it, two boxes look the same, with up to six red underlined links, and the page says little that rewards progress. It is weakest at both ends: after one answer ("299 soru kaldı") and when everything is answered (finding 3).

## Findings

### 1. blocking: home page is cut off at the right with large text (`section-box.tsx`)

Both section boxes are wider than the screen, so the page scrolls sideways, for new and returning users.

| Width | Text | TR | EN |
|---|---|---|---|
| 320px | 150% | 10px | 4px |
| 375px | 200% | 61px | 53px |
| 320px | 200% | 116px | 108px |

The last page had only the known 4px at 320px with 200% (from the header). Cause: grid and flex items do not get smaller than their longest word.
Fix: `min-w-0` on the `<section>` in `SectionBox`, and `min-w-0 wrap-anywhere` on the `<span>` inside its heading link. Tried in the browser: 0px at 375px, and the known 4px at 320px.

### 2. suggestion, please do now: "Ana sayfaya dön" loses the focus for returning users (`home.tsx`)

After the back link on the About, legal, or test page, the focus is on `body`, not on the `h1`, so a screen reader may announce nothing. New users, and returning users who come from the B1 page, are fine. Tab still goes on to "Devam et". Cause: at first `useToday()` is null, so the view for new users is rendered and hidden, and its hidden `h1` cannot take the focus. The About and legal back links are new, so more people meet this.
Fix: know the day already in the first render after a navigation inside the app, or move the focus when the returning view replaces the hidden one. Add a test.

### 3. suggestion, please do now: the dark box has no real next step when all questions are answered (`home-today.tsx`)

It says "Bütün soruları cevapladın!" and "Devam et", which opens practice again at question 1.

- With mistakes: label "Bütün soruları cevapladın!" / "You have answered all questions!", name "Yanlışların" / "Your mistakes", text "6 soru" / "6 questions", button "Tekrar et" / "Review them", to the review page.
- Without mistakes: the same label, name "Sınav simülasyonu" / "Exam simulation", text "33 soru, 60 dk" / "33 questions, 60 min", button "Başla" / "Start", to the exam page.

### 4. suggestion: make the returning page less dry

- **Gold for Deutsch B1**, as in the approved mockup: it tells the sections apart at a glance. Light: icon `#7a5600` on 15% gold (5.9:1). Dark: gold for B1 and red for the test, because both are gold there now.
- **Fewer underlines:** row names in the text color with a "›" at the right end instead of red and underlined. The whole row is already the link.
- **Last exam in its own row**, not as a line under the heading, where "geçemedin" is the first thing one reads and the English text wraps. Value of the row "Sınav simülasyonu":
  - passed: "Son: 28 / 33, geçtin" / "Last: 28 / 33, passed"
  - not passed: "Son: 14 / 33, hedef 17" / "Last: 14 / 33, goal 17"
  - no exam yet: as now
- **First steps:** with fewer than 30 answers, count what is done: "{{count}} soru cevapladın, güzel başlangıç!" / "{{count}} questions answered, good start!" (singular: "1 question answered, good start!").

### 5. suggestion: About page, the sentence about requirements

"Başka" has nothing to refer to. Proposal:

- TR: "Vatandaşlık için test ve B1 Almanca tek başına yetmez. Başka şartlar da var, bazı kişiler için de muafiyetler. Ayrıntılar BAMF sayfasında."
- EN: "The test and B1 German are not the only requirements for citizenship. There are others, and some people are exempt. See the BAMF page for details."

It is about the law, so the human should see it.

### 6. suggestion: in landscape, the rating buttons are out of view after the flip (`flashcard-session.tsx`)

At 667 x 375 the buttons end at 452px and at 844 x 390 also at 452px, so every card needs scrolling. The same happens at 320 x 454. `handleFlip` only checks whether the card ends above the bar, but on low screens the bar is not sticky.
Fix: there, scroll until the end of the bar is in view, but never so far that the meaning leaves the screen.

### 7. suggestion: small things

- **Front of the card:** the word stands at the left edge of a large empty card. Center it horizontally, which looks more like a card. Keep the size: at 30px, "Vorstellungsgespräch" breaks.
- **EN, 320px:** "Hard to remember" needs two lines and makes the first row 92px high. "Hard" would do.
- **EN text for B1:** "Tips that can save you in the exam are coming here soon." sounds translated. "Tips that can save you on exam day are coming soon." The Turkish texts are natural.

## Card session

- **One screen, no movement:** at 375 x 629, 375 x 667 and 390 x 664 the card and all buttons stood in exactly the same place on all 14 cards, without scrolling. At 375 x 548 some cards scroll 8 to 24px after the flip, at 320 x 568 16 to 68px in TR and up to 108px in EN. The meaning and the buttons are in view, and the next card starts at the top.
- **Colors:** understandable and not alarming, because the fill is pale. Text contrast is 5.4:1 or more in both themes, edges 3.2:1 or more. With red-green color blindness, red, orange and green look alike and only blue differs, so the words and days must stay, as they do.
- **Tap targets:** buttons 52px high, arrow 44 x 44px. The arrow has a clear name for screen readers.

## Checked and fine

- axe: nothing on the home page, the About page and the card back. In forced colors it reports the dark box, but the screenshot shows readable system colors.
- After an answer: focus on the feedback; result, explanation and "Sıradaki soru" are in view together at 320 x 568 and 375 x 629; the next Tab reaches the button.
- Screen reader names: hidden `h1`, week, streak, rows with their numbers; the bars are hidden because the text says the same.
- Slow connection: "Yükleniyor…" appears for returning users and on "Devam et"; without scripts the page appears after 10 seconds. No layout shift with late scripts.
- The independence disclaimer is in the footer, and the translation notice is on the About page, as `requirements.md` now says. No draft notes on the pages I saw. Umlauts and Turkish characters are correct.

# Round 2

**Verdict: APPROVE**, no blocking findings. Fresh build, same tools and the same limits as in round 1.

| Finding | Result |
|---|---|
| 1. Large text on the home page | Solved: no sideways scroll at 320px with 150%, or at 375, 412 and 1280px with 200%. Only the known 4px at 320px with 200%. |
| 2. Focus after coming back | Solved: on the `h1` from the About, legal, test and B1 pages, for new and returning users. The next Tab goes to the content. |
| 3. All questions answered | Solved: leads to the mistakes, or without mistakes to the exam. |
| 4. Returning page | Solved: gold and red icons in both themes, "›" instead of underlines, last exam in its row, "1 soru cevapladın, güzel başlangıç!". The page is calmer and the sections differ at a glance. |
| 5. About text | Solved, and the new wording is clear. It is about the law, so the human should see it. |
| 6. Landscape | Solved: at 667 x 375, 844 x 390 and 667 x 320, meaning and buttons are in view after the flip. Still open at 320 x 454, see below. |
| 7. Small things | Solved. |

Cards at 375 x 629: again no movement on 14 cards in TR and EN. axe found nothing on the home page, the About page and the cards.

Suggestions, not for this upload:

- At 320 x 454 (a very small phone with browser bars) the rating buttons still end below the screen, so each card needs a short scroll.
- EN, 320px: "Not remembered" and "again in this session" take two lines each, so the first row is still 92px high. "Forgot" and "again today" would fit.
