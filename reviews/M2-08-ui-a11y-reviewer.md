# M2-08 UI and accessibility review: flashcard session, round 1

Verdict: `CHANGES_REQUESTED`

One blocking finding: the number keys rate a card even when the focus is outside the card. The fix is small. The rest of the session works well.

## How reviewed

Build of my own copy on my own local server, in Playwright Chromium (headless). Full sessions in TR and EN, as a first-time and a returning user. All 360 cards were flipped and rated in both languages at 320x568, 375x629, 768 and 1280px, and measured. I tried the fixes for findings 1 to 3 in a second copy; the project code is unchanged.

Text was enlarged in two ways: with the browser's font size setting (32px), and with only the page text enlarged (root font size).

## Blocking

1. `blocking`: `flashcard-session.tsx`, the `keydown` listener on `document`. **Keys 1 to 4 rate the card wherever the focus is.** With the answer shown and the focus on the "English" link, pressing 3 rated the card, saved it, and moved to the next one. There is no undo, and the card can be away for up to 30 days. This fails WCAG 2.1.4 (level A): the keys cannot be turned off or changed, and they do not depend on focus. It mostly affects people who use speech input or hit keys by accident.
   - Fix: put the card, the bar, and the key hint in one `<div tabIndex={-1} onKeyDown={handleKey} className="outline-none">`, and remove the `document` listener with its effect. No setting is needed, and there is less code than now.
   - Tried: the keys still work through the session, because focus is always moved to the card. They also work after a click on the card. They do nothing on a header link.
   - Two tests in `b1-deck.test.tsx` expect the present behavior and must change: "held keys and keys with a modifier do nothing" (sends keys to `body`) and "a language switch keeps the flipped card…" (presses 3 on the switcher).
   - Side effect: after a language switch, or after coming back to a session, the user must first Tab to the card or click it.

## Suggestions

2. `suggestion`, recommended now: `handleFlip`. **With only the text enlarged, the rating bar hides the answer.** At 200% the meaning was covered after the flip on all 360 cards at 375x629 and 320x568. At 150% (375x629) it was covered on 8 (EN) or 9 (TR) cards. It can be reached by scrolling, so this is not blocking. It does not happen with the browser's font size setting, because the bar is then not sticky.
   - Fix: after `heading.current?.scrollIntoView()`, add `back.current?.scrollIntoView({ block: "nearest" })`, and give the `h3` `scroll-mb-24`.
   - Tried: at 375px and 200%, 4 (TR) and 1 (EN) covered cards remain, and none at 150%. At 320px and 200%, 169 (TR) and 158 (EN) remain, because the bar takes most of the screen. Nothing changes at normal text size.
3. `suggestion`, recommended now: `flashcard-view.tsx`, `min-h-72`. **On low screens and with a large browser font, "Show answer" is out of view on every card.** On a phone held sideways (667x375) the button is cut off. With the 32px font setting at 375x629 it starts at 656px, below an empty area. The fixed height only helps where the bar is sticky.
   - Fix: `[@media(min-height:30rem)]:min-h-72`, the same limit as the bar. Tried: the button starts in view in all these cases.
4. `suggestion`: `GermanSide`. **Plural and feminine form are easy to mix up.** "der Auszubildende, die Auszubildenden" is followed by "die Auszubildende", and nothing says which is which. Screen readers also read them as one heading.
   - Fix: a small muted label before the feminine form, for example "Kadın için:" / "Feminine:". D37 fixes how the forms are shown, so this needs a short decision.
5. `suggestion`: `GermanSide`. **The article is separated from its plural** at 375px: "der Sachbearbeiter, die / Sachbearbeiter". The article is what people learn here.
   - Fix: put "die {plural}" in its own `inline-block` span, so that it moves to the next line as a whole.
6. `suggestion`: `tr.json`. Better Turkish texts, see below.

## Open point 1: the shortcuts

As built, not acceptable (finding 1). Requirements 5.1 can stay as they are: keys that act only while the card has focus meet WCAG 2.1.4. Space is not the problem. It already leaves buttons and links alone, and it does not rate.

## Open point 2: the Turkish texts

| Now | Natural? | Better |
|---|---|---|
| Biten kart: 0 / 5. | Understandable, a little stiff | Tamamlanan kart: 0 / 5. |
| Bu kart yeniden karşında. | Correct, but sounds dramatic | Bu kartı tekrar ediyorsun. |
| Geçmiş zaman biçimleri | Correct, sounds like a grammar book | Keep, or "Präteritum ve Perfekt", the names used in German courses |
| Ne kadar iyi bildin? | No, it reads like translated English | Ne kadar kolay hatırladın? |

"Ne kadar kolay hatırladın?" also fits the answers Zor, İyi, and Kolay. If it is used, change `how.rate` to match: "Ardından ne kadar kolay hatırladığını seç. Hatırlayamadıysan “Tekrar” düğmesine bas: …". The human is the native speaker and should decide.

## Results

| Check | Result |
|---|---|
| Layout | No sideways scroll and no cut text on any card. Umlauts and Turkish characters are correct. |
| Bar at normal text size | At 375x629 it covers nothing on any card. At 320x568 it touches only the draft note, on 12 Turkish cards. |
| Focus | Start: the card. Flip: the meaning. Rating: the next card. End: the summary. Close: the heading of the start screen. |
| Keyboard | The whole session works. Order is logical, every control has the 3px outline, and none is covered. Keys before the flip do nothing. |
| Screen reader (accessibility tree) | Front: progress, then the German word. Back: "Anlamı" and the meaning. Buttons: "Zor 7 gün sonra", in a group named by the question. Headings go h1, h2, h3. |
| `lang` | German words, forms, and examples are `de`. Translations are `tr` or `en`. |
| axe | No violations on the screens checked, in both languages. Card and start screen also in both themes. |
| Contrast | Text at least 6.98:1 in light and 8.37:1 in dark. Button borders 7.14:1 and 10.31:1. |
| Touch targets | Rating buttons 168x52px at 375px, back link 44px high. |
| Forced colors, motion | Buttons, lines, and focus are visible in light and dark. There is no animation. |
| Double tap | On Start, "Show answer", and a rating: never skips or rates a card by accident. |
| Card that comes back | Is announced as a repeat, and its three other buttons all say "tomorrow", which is true. |
| Language switch, Back | Card, flipped side, and progress stay. After a reload the start screen shows what is left. |
| Empty and error states | Nothing due, limit reached, limit reached with due cards, and unknown deck (status 404) are clear. A started session goes on offline. |
| Notices | The draft note is on the start screen and on every back. Both disclaimers are in the footer. Nothing looks like an official site. |

**Rating labels:** clear for someone new to this. The start screen explains "Again", and each button says when the card returns.

**Design:** the empty space on short fronts is fine at normal size, because it keeps the button nearly in place. The order on the back is right: meaning, verb forms, example, translation, note.

## Not checked

- Real phones, Safari, Firefox, a real screen reader, and real speech input.
- Text enlargement by Android or iOS itself. Finding 2 comes from an enlarged root font size.
- Midnight during a session, two tabs, and blocked storage (M2-11).

# Round 2

Verdict: `APPROVE`

The blocking finding is fixed and no new blocking finding appeared. One optional suggestion is left.

Checked with a fresh build of my own copy in the same browser: full sessions by keyboard in TR and EN, and again all 360 cards in both languages at 320x568, 375x629, 667x375, 768 and 1280px, with normal and enlarged text.

| Round 1 finding | Result |
|---|---|
| 1. Keys rate a card from anywhere | Fixed. Pressing 3 on the language links, the back link, and a footer link rates nothing. Including the title is fine: after coming back to a session, space and 3 work at once. After a language switch, a click on the card or Tab is enough. |
| 2. Rating bar hides the meaning, only page text enlarged | Fixed at 375px. At 150% it is covered on no card, at 200% on 4 (TR) and 1 (EN), each time only in part. For 320px, see below. |
| 3. "Show answer" out of view | Fixed. On a phone held sideways the button is fully in view on every front. After the flip, the tops of the rating buttons show and a short scroll is needed. With the 32px font setting at 375x629 the button starts in view on every card. |
| 4. Plural and feminine form | Fixed. "Kadın için: die Auszubildende" is clear, and only the German part is `de`. |
| 5. Article apart from its plural | Fixed. "die Sachbearbeiter" moves to the next line as a whole. Very long words still break with a hyphen at 320px. |
| 6. Turkish texts | Applied. The new texts fit, and the start text matches the question. |

**Focus:** start: the card. Flip: the meaning. Rating: the next card. End: the summary. Close: the heading of the start screen. Language switch: stays on the switcher. Every tab stop has the outline and none is covered.

**Bar at normal text size:** covers nothing at 375px and wider. At 320x568 it touches only the draft note, on 12 (TR) and 2 (EN) cards. No sideways scroll.

## 320px with only the page text at 200%

Acceptable as built. The start of the meaning is in view after the flip, the rest comes with a short scroll, and it needs the smallest screen, the largest text, and a way of enlarging that leaves the bar sticky. With the browser's font size setting it does not happen.

`suggestion`, optional: a media query cannot see this text size, so "not sticky there" is not possible with one. The smallest fix I found lets a tall rating bar slide partly below the screen, in `app.css` inside the `min-height: 30rem` block:

```css
.sticky-bar:has([role="group"]) {
  bottom: min(0px, 50vh - 14rem);
}
```

I tried it on one card (Sachbearbeiter) at 320x568 and 200%: the whole meaning is in view, and Tab brings each rating button into view. The price is that "İyi" and "Kolay" are below the screen until the user scrolls. By calculation it changes nothing at normal text size. Only the rating buttons have such a group, so the bars in the test part stay as they are.

## Good to know

A click on "Start" within 400 ms after the page appears is now ignored (the new double tap protection). I noticed it only with a script; a person is very unlikely to.

## Not checked

The same as in round 1: real phones, Safari, Firefox, a real screen reader, speech input, and text enlargement by Android or iOS itself.
