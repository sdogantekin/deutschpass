# M2e-01: UI and accessibility review, round 1

**Verdict: APPROVE**, no blocking findings. Please do 1 and 2 before the upload; both are small.

## How I reviewed

Fresh build of the uncommitted work on top of c6596c1, in my own copy. Playwright (Chromium) with screenshots, axe, touch and keyboard, TR and EN: 320 x 568, 375 x 548, 375 x 629, 390 x 664, 768 x 1024, 1280 x 800, 150% and 200% text, dark mode at 375px, forced colors. I walked the whole way: arrival, right and wrong answer, both choices, and home again.

Not tested: a real iPhone or Safari, Firefox, a real screen reader.

## The three questions of the human

1. **Does the question hide what the app offers? No longer.** At 375 x 629 both sections are completely in view (they end at 549px), and the question starts below them. The page reads as "what it is, what is in it, try it". At 320 x 568 only the first section is in view and the top edge of the second one shows.
2. **Is the user still thrown into practice? No.** After a right and a wrong answer, the result, the explanation, "Nasıl devam etmek istersin?" and both buttons are in view together, also at 320 x 568. Each button opens the page of its section, and nothing starts by itself.
3. **Does the way home take two steps? No longer.** "Ana sayfa › Vatandaşlık testi" is on all seven pages that I checked below the sections, and home is one tap away. A running card session has only the arrow to Deutsch B1, but the logo leads home in one tap.

## Findings

### 1. suggestion, please do now: on `/test`, the state looks required (`test.tsx`)

Yes, it does. A label, a hint and a large empty select stand above the practice box, like the first step of a form. This matters more now, because the first answer leads exactly here.

Smallest fix, without new texts: put `<StateLine />` below `<PracticeBox />`, above the list with the exam. Then the page starts with "Cevapladığın: 1 / 300 soru" and the button, and the state stands next to the exam, which needs it.

If the place should stay, use another hint, only on this page:

- TR: "Testteki 33 sorunun 3'ü eyaletinle ilgili. Alıştırmaya eyalet seçmeden de başlayabilirsin."
- EN: "3 of the 33 test questions are about your state. You can start practicing without choosing one."

### 2. suggestion, please do now: English texts

| Now | Better | Why |
|---|---|---|
| Try it yourself: one question | Try a question | "it" refers to nothing |
| How do you want to go on? | What would you like to do next? | correct, but sounds translated |
| Try the B1 words | Learn B1 words | one tries an app, not words |

In Turkish, "B1 kelimelerini öğren" is better than "B1 kelimelerini dene" for the same reason. The other new texts are natural in both languages.

### 3. suggestion, for later: the deck pages move while loading (`flashcard-start.tsx`)

The 0.166 is not caused by load on the machine. It happens on every direct visit or reload, with a fast and a slowed-down processor.

| Page | 320px | 375px |
|---|---|---|
| Mixed deck | TR 0.157, EN 0.166 | TR 0.140, EN 0.155 |
| One deck | TR 0.153, EN 0.175 | TR 0.095, EN 0.111 |

Above 0.1 counts as "needs improvement". "How it works" and the start button appear only when the progress is known and push the footer down. The code of this part is not new. Fix: give the content the height of the screen until the progress is known, so that the footer starts below it.

## Checked and fine

- **axe:** nothing on the home page before and after the answer, `/test`, and the seven pages with a path.
- **Large text:** no sideways scroll at 320px with 150% or at 375px with 200%; only the known 4px at 320px with 200%.
- **Keyboard and focus:** after the answer, the focus is on the result, and the next two Tabs reach the two buttons. After each choice and after going home, it is on the `h1`.
- **Screen reader names:** the path is a navigation "Sayfa yolu" / "Page path" with a list of two links. Each section row is one link with its name and its sentence.
- **Tap targets:** path links are 44px high, section rows 92px or more, buttons 48px or more.
- **Layout shift:** none on the home page, Deutsch B1 and practice; 0.037 or less on `/test`.
- **Forced colors and dark mode:** readable. The independence disclaimer is in the footer of the home page, and the page does not look official.
