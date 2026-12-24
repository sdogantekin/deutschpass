# M3-04: UI and accessibility review, round 1

**Verdict: APPROVE**, no blocking finding. Findings 1 to 4 are small and should be done before the human sees the screens.

## How I reviewed

Fresh build of the uncommitted work on `m3-b1-tips`, in my own copy, Playwright (Chromium) with screenshots and axe.

- Complete rounds of all three tips: TR 375 x 629 all right and all wrong, TR 320 x 568 all right, EN 320 x 568 all wrong, EN 375 x 629 dark with 3 of 5 right, TR 375 x 629 with 200% text all wrong. axe on every question, answer and result.
- Scroll positions measured again with touches by coordinate: TR 320 and 375, EN 390 x 664.
- Keyboard only: the first two exercises at 1280px (TR). Also language switch and going back within a round, forced colors for one "gap", the list and tip pages with done signs, the result when all tips are done.

Not tested: a real iPhone or Safari, Firefox, a real screen reader (I read names and announcements from the accessibility tree), 200% text at 320px, a double tap.

## Judgement as a designer

- **Clear at once:** yes, in all four kinds. One short instruction, one thing to tap. The empty places in "Cümleyi kur" explain themselves, the speech bubble makes "Ne cevap verirsin?" a conversation.
- **Light:** one tap answers, the feedback stands right below, "Devam" is always under the thumb. At 375 x 629 and 390 x 664 the page stays where it is after almost every answer (once 34px).
- **Rewarding:** 5 / 5 with the gold marks feels good and stays calm. Few right answers are the weak moment (findings 2 and 3).
- **Not wordy.** Two sentences of explanation are right. The longest block is a "build" with other right orders, and that is useful.

## Your four questions

- **(a) Crossed out plus check mark:** clear when the user was right, confusing when not. See finding 1.
- **(b) Tones:** the first two are good. New text for the third in finding 3.
- **(c) Main button with 0 to 2 right:** not right, text and button contradict each other. See finding 2.
- **(d) Scrolling at 320 x 568:** fine, keep it. It moves only as far as needed to show the result and the start of the explanation, and "Devam" stays in view. The cut line shows that there is more. Only the longest reply (about 200px) pushes the question away, and it is one swipe back. The real problem at this size is before the answer: finding 4.

## Should be done, not blocking

### 1. `suggestion`: Signs only for the user's own tap (`exercise-mistake.tsx`)

After a wrong tap, a correct word like "Ich" gets the cross, and the wrong word "abholen" gets a check mark in green while it is crossed out. Read quickly, this says "Ich is wrong, abholen is right", the opposite of the truth.

- **User was right:** as now, crossed out with the green check. It rewards the tap.
- **User was wrong:** the cross stays on the tapped word. The wrong word is crossed out with a strong `border-ink`, no check mark, no green. The hidden text "yanlış kelime buydu" stays.

### 2. `suggestion`: With 0 to 2 right, the main button should lead to the rules (`tip-result.tsx`)

The text says "look at the rules", the big button says "next tip". A tired learner follows the button.

| | Main button | Quiet |
|---|---|---|
| 0 to 2 right | "Kurallara bak" / "Look at the rules" (goes back to the tip) | "Tekrar dene", "Sıradaki: ..." |
| 3 to 5 right | as now | as now |

Also, "Bütün ipuçlarını tamamladın!" appears directly under "0 / 5 doğru", and again after every repeated round. Show it only with 3 or more right.

### 3. `suggestion`: Text for 0 to 2 right (`tr.json`, `en.json`, `result.few`)

"Denemek de öğretir" sounds like a proverb from a teacher. Short and concrete is kinder:

- TR: "Kurallara bir göz at, sonra bir daha dene."
- EN: "Take a quick look at the rules, then try again."

### 4. `suggestion`: At 320 x 568 the words of a "build" are hidden behind "Kontrol et" (`exercise-build.tsx`, `exercise-bar.tsx`)

In both exercises with six parts, **none** of the six words is completely visible at the start, in TR and EN. Only the upper edge of the first row shows above the bar. The bar is taken by a button that cannot be used yet.

Fix: let the bar stick only when all places are filled, `position: static` while the button is disabled. Tried in the browser: 5 of 6 words are visible on "Satzbau" 5 and 4 of 6 on "Sprechen" 4, and all 5 instead of 3 in the short one. If the bar then moves when the last word is placed, check that it does not land under the finger.

## Optional

### 5. `suggestion`: The green bar next to "Tam olmadı" (`tip-exercises.tsx`)

The bar grows in the same green as "right", also after a wrong answer. It counts answers, not right ones. A neutral color (ink) in the exercises would avoid the mixed message. Keep it if the same bar is used the same way for the word cards.

### 6. `suggestion`: A space before the comma in the name of a placed word (`exercise-build.tsx`)

The name is "abholen , 1. yer, geri al". Harmless, but some voices pause twice.

## Checked and fine

- **axe:** nothing in any state. No sideways scrolling, also with 200% text at 375px. All buttons and links in the content are at least 44 x 44px, answers and words 48px.
- **"Build" by keyboard:** Enter places a word and moves the focus to the next free word, after the last one to "Kontrol et". Status: "abholen: 1. yere kondu", "die Kinder: geri alındı". Taking back moves the focus to the word in the pool. Placed words say their place and that they can be taken back.
- **Focus:** new exercise to its heading, answer to the result ("Tam olmadı", "Doğrusu: ..."), then Tab to "Devam", result page to the score, back to the title of the tip. After a language switch the round goes on and the focus stays on the switcher.
- **Not by color alone:** sign, border and bold or crossed-out text everywhere. In forced colors, signs and texts stay visible.
- **Result:** score as text in the heading, the row of signs is hidden from screen readers.
- **Done signs:** check mark and "Tamamlandı" / "Done" in the list and beside the button. They wrap below long titles at 320 and 375px without cutting. The list shows "2 / 3 tamamlandı" with a bar.
- **200% text:** the bars are not fixed, words stay whole in the exercises I looked at.
- **Light and dark, umlauts, Turkish characters:** correct on all screenshots.

---

# Round 2

**Verdict: APPROVE.** Points 1 to 6 are done. Two small leftovers below, neither blocks.

Fresh build of the current work. Complete rounds of all three tips: TR 320 x 568 all wrong, EN 320 x 568 dark all right, TR 375 x 629 dark all wrong, EN 375 x 629 with 3 of 5 right, and 200% text at 375px (TR) and 320px (EN, except the last question of "Satzbau", which I built separately). axe found nothing on any screen of these rounds. The new bar was tested with touches, the build by keyboard. Not tested: a real iPhone or Safari, Firefox, a real screen reader.

## The bar that stops above the finger

**It feels natural, keep it.** In the short sentence at 320 x 568 it appears directly below the finished sentence, so the eye goes sentence, button. The finger is on empty space, and a second tap hits nothing. The empty strip below (54 and 111px in my tests) is not disturbing. The bar never covered the sentence, the smallest distance was 10px. At 375 x 629 it is at the bottom edge as before, because the last word is not in the way there.

At the start at 320 x 568, 5 of 6, 4 of 6 and 5 of 5 words are now completely visible (before: 0, 0 and 3).

## Other changes

- **"Mistake" after a wrong tap:** clear now. The cross is on the tapped word only, the wrong word is crossed out with a strong frame, in both themes.
- **Instruction:** "Hata nerede? Kelimeye dokun" is better than before. It asks a question, and it also fits a word that is only in the wrong place. One line at 320px in TR and EN.
- **0 to 2 right:** text and main button now say the same. "Sıradaki: ..." stays reachable as a quiet link and wraps cleanly at 320px.
- **Neutral bar:** no longer looks like "right". Visible in both themes.

## Leftovers

### 7. `suggestion`, please do it: the keyboard focus can be outside the screen (`exercise-build.tsx`, `focusTile`)

With six parts at 320 x 568, the focus moves to the last word "wenn", which starts 1px below the screen. The user does not see where the focus is. The cause is `preventScroll: true`. It is right for touch, but not for the keyboard. Fix: `preventScroll` only if `event.detail > 0`, as you already do for the bar. Tried in my copy with the sentence of five parts at 320 x 256: "Kontrol et" was cut off before and is completely visible after.

### 8. `suggestion`: the speech bubble is too wide with 200% text at 320px (`tip-exercises.tsx`, `reply`)

The page scrolls sideways by 48px on "Sprechen" 3 and 23px on "Verben" 4, in both languages, because of "Freitagabend" and "gesprochen". Fix: `max-w-full wrap-anywhere hyphens-auto` on the bubble. Tried with the same CSS: only the known 4px of the header remain. At 375px there is no such scrolling.
