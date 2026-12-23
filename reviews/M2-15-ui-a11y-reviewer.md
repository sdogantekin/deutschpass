# M2-15 UI and accessibility review: new card design and rating names, round 1

Verdict: `APPROVE`

The result solves all of the human's points in TR and EN. No blocking findings. I recommend applying suggestions 1 and 2 before the human sees the new preview: both are small, and I tried both.

## How reviewed

Fresh build of my own copy on my own local server, in Playwright Chromium (headless). All 360 cards were flipped and measured in both languages at 320x568, 375x629, 390x844, 768, 1280px, and sideways (667x375, 844x390). Also at 130, 150 and 200% page text, and with the browser's font size set to 32px. The fixes were tried in a second copy; the project code is unchanged.

## The human's points

| Point | Solved? |
|---|---|
| Noun or verb? | Yes. The label at the top of the card says İsim, Fiil, Sıfat, Zarf, or Kalıp. |
| "die Mieten" is a plural | Yes. "Çoğul die Mieten" is a line of its own, clearly smaller than the word. |
| Masculine, feminine, then plural | Yes. "der Vermieter / die Vermieterin", then "Çoğul die Vermieter". It also works where the forms look alike (der Auszubildende, die Auszubildende, Çoğul die Auszubildenden). |
| Unclear question and "Good", no answer for "not remembered" | Yes. The question is yes or no, and "Hatırlamadım" comes first. See suggestion 1 for the line below each name. |
| Looks like a card | Yes, in light, dark, and forced colors. |
| Font sizes show what matters | Yes. The eye goes to the word, then the meaning, then the example. Labels, translation, and note stay back. |

## Suggestions

1. `suggestion`, recommended now: rating buttons, `pages.deck.back`. **The name and the time now read as one wrong sentence.** "Hatırladım / 3 gün sonra" says "I remembered, 3 days later", and "Remembered / in 3 days" is just as odd. "Hatırlamadım / bu çalışmada" can mean "I did not remember it in this session". The old one-word names did not have this problem. A screen reader reads both lines without a pause.
   - Fix: say that the card comes again. TR: "bu çalışmada tekrar", "yarın tekrar", "{{number}} gün sonra tekrar". EN: "again in this session", "again tomorrow", "again in {{number}} days".
   - Tried: at 375px and wider everything stays on one line and the bar keeps its height. At 320px it still fits in TR. In EN the bar grows by 20px there, and covers up to 40px at the end of 67 cards instead of up to 20px on 16. It never covers the meaning.
2. `suggestion`, recommended now: `handleFlip` in `flashcard-session.tsx`. **On taller phones the whole page also jumps with every flip.** At 390x844 it scrolls by 96px on each flip and back again on the next card, although the back fits without scrolling. The word then moves by about 190px instead of about 100. At 375x629 this does not happen.
   - Fix: scroll only if needed. Use `scrollIntoView({ block: "nearest" })` for the heading, then the same for the `<article>`, then for the meaning as now.
   - Tried: no page scroll on a flip at 390x844, 412x915, or 1280x800. The meaning is still in view on every card at all sizes I repeated, including 320px and 150% text.
3. `suggestion`: `tr.json`, `pages.deck.past`. **"Geçmiş" alone is a little bare**, because it also means "history". Better: "Geçmiş zaman". In EN, "Past" is fine.

## The word moves up after the flip

Not disturbing once suggestion 2 is applied, and I would keep it. The meaning appears close to where the word was: at 375x629 the word is at 207px and the meaning at 193px, so the eye is already in the right place. The simple alternative is to put the word at the top on the front too. It would then not move, but the front would have a large empty area below it and look less like a card.

## Turkish texts

All natural except the two points above. "Kalıp" is the usual word for a fixed phrase, and "Zor hatırladım" and "Çok kolaydı" are what people say. The new start text is clear.

## Results

| Check | Result |
|---|---|
| Order of the ratings | Good: from not remembered to very easy, with growing times. For a card that came back, the last three all say "tomorrow", which is true. |
| Special cards | "Çoğulu yok" and "Yalnızca çoğul" are clear. Long words, phrases, and long verb forms fit. No sideways scroll on any card at any size. |
| Tapping the card | Works. Nothing on the card itself shows it, but the start text says so and the button is always there, so nobody gets stuck. Selecting text with the mouse does not flip the card. |
| Double taps | On Start, on the card, and on a rating: no card is rated by accident. |
| Bar | At 375x629 and larger it covers nothing. At 320x568 it covers up to 32px at the end of 19 (TR) and 16 (EN) backs, never the meaning. |
| Sideways | "Show answer" is in view on every card. After the flip, the ratings need a short scroll. |
| Large text | The meaning is in view after the flip on every card at every text size. At 150 and 200% the ratings are below the card, so the user scrolls to them. With the 32px font setting, "Show answer" is also below the screen on 82 of 360 cards at 375x629. |
| Screen reader (accessibility tree) | A new card: "İsim der Vermieter die Vermieterin Çoğul die Vermieter". After the flip: "Anlamı: ev sahibi". German parts are `de`. The progress and "Bu kartı tekrar ediyorsun." are a description of the heading, and also normal text just before the card. |
| Keyboard and focus | Start, flip, rating, and end move the focus correctly. All four ratings have a visible outline and are not covered. Keys do nothing on header links. |
| Contrast | Muted text on the card at least 7.15:1 in light and 7.45:1 in dark. The border of the card is faint (1.3:1), which is fine because it is only decoration. |
| axe | No violations: 12 types of card, front and back, TR and EN, and one card in dark mode. |
| Notices | The draft note is on every back. |

## Not checked

- Real phones, Safari, Firefox, and a real screen reader. Some screen readers do not read descriptions of headings, so the progress may not be heard automatically.
- Text enlargement by Android or iOS itself.
