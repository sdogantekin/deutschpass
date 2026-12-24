# M3-08: UI and accessibility review, round 1

**Verdict: APPROVE**, no blocking finding. Findings 1 to 3 should be done before the human sees it.

## How I reviewed

Fresh build of the uncommitted work, in my own copy, Playwright (Chromium), with 15 lessons. Home, Deutsch B1 and the list in five states (new, one lesson done, all parts used, cards of today done, all lessons done), and About as a new user: TR 375 x 629 and 1280px, EN 375 x 629, EN 320 x 568 dark, EN 375px with 200% text. All 15 lesson pages in TR and EN at 320 and 375px, TR also with 200% text. axe on every page. Keyboard on Deutsch B1. Five more lessons arrived in the folder during the review; I have not seen them. Not tested: a real iPhone or Safari, Firefox, a real screen reader.

## Judgement as a designer

- **What to do first on Deutsch B1:** clear. There is one filled button on the page, "Başla" or "Devam et", and it is in view without scrolling in every state at 375 x 629.
- **Lessons box:** equal, not louder. Same box, same heading, same bar, but an outlined button. Naming the next lesson on the button is good.
- **Home:** calm. One dark box, then two boxes with rows of the same kind. The new row "Mini dersler 3 / 15" fits in without a word of explanation. With only one lesson done, "Sıradaki mini ders" is the right offer.
- **First visit (D52):** both sections end at 549px at 375 x 629 in TR and EN, so they are in view. At 320 x 568 the box "Deutsch B1" starts in view and ends about 100px below the edge; it is still recognizable.
- **List:** 3.6 screens at 375px. The groups and bold titles make it scannable, the descriptions and done signs less so (3, 4).
- **Lesson pages:** none is too long, 4.2 to 5.7 screens ("Verben" 5.8, "Sprechen" 8.7 with the jump link). The tables are the best part.

## Should be done, not blocking

### 1. `suggestion`: The "next" lesson is not a good second lesson (`tip-progress.ts`, `nextTip` in `tip-session.ts`)

After "Cümle düzeni", the app offers "İsmi açıklayan cümleler" (relative clauses) on home, on Deutsch B1 and after the questions. Relative clauses need the cases, and those come twelfth in the list. Until now this was only an order in a list, now it is the recommended way, and a learner who fails at the second lesson does not come back.

Fix: choose the next lesson by `order`, the numbers of the owner's topic sheets: word order, past tenses, future, modal verbs, Konjunktiv II, Passiv, cases, adjectives, relative clauses, ... The list can keep its groups.

### 2. `suggestion`: Endings are torn apart at the hyphen (`marked-text.tsx`)

In "Sıfatlar ve karşılaştırma" the line ends with "-" and "en" stands on the next line (TR at 375 and 390px, EN with "-e"). Also "-en" in "Haller ve zamirler" (EN, 320px) and "-ieren" in "Geçmiş zamanlar" (TR, 390px). In a lesson about endings this is hard to read. Fix: `whitespace-nowrap` for marks that begin with a hyphen, or the non-breaking hyphen (U+2011) in the content.

### 3. `suggestion`: Done signs jump between two places (`b1-tips.tsx`)

At 375px in TR, "Tamamlandı" stands on the right in 10 rows and below the title in 5, so the eye cannot run down one edge. Fix: only the check mark, always at the right edge, with "Tamamlandı" as `sr-only` text. The shape is enough, and "15 / 15 tamamlandı" above explains it.

## Optional

4. **Descriptions in the list:** some second sentences are advertising, not information. They can go, and those rows become shorter: "Bir kez anla, hep kullan.", "bir daha düşünme", "Küçük kelimeler, büyük fark.", EN "Small words that make a big difference." "küçük" appears in four of the fifteen, "small" in five.
5. **Titles:** people know the German names from their course, as in "Passiv: edilgen cümle". Better: "Relativsatz: ismi açıklayan cümle" instead of "İsmi açıklayan cümleler". EN "Words that open a side sentence" is clumsy, better "Connecting words: weil, dass, wenn".
6. **Deutsch B1, heading "Desteler":** the lessons now stand between the mixed deck and the decks. "Kelime desteleri" / "Word decks" makes clear that this is about words again. Moving the lessons below nine decks would hide them, so keep the order.
7. **Deutsch B1, subtitle:** "Kelime kartları ve mini dersler" repeats what the boxes say. It can go, the page gets 24px shorter.
8. **"möchten" is divided ("möch-ten")** in the first table of "Modal fiiller" at 320px (TR), although there is room. Fix: no hyphenation in the first column. Tried in the browser: at 320px all tables of all 15 lessons still fit, in TR and EN.

## Question for the human

The week and "3 gün üst üste" stand above both boxes but count only cards (D43, D57). Whoever does only a lesson today sees an empty day. That was fine while the page had only cards. Should a finished lesson also mark the day?

## Checked and fine

- **axe:** nothing on any page. No sideways scrolling, also with 200% text at 375px, there only the tables scroll in their boxes.
- **Tables** in `faelle-und-pronomen`, `adjektive`, `praepositionen`, `modalverben`: they fit at 320px, five columns included, no cut or broken word except "möchten".
- **Keyboard:** the order on Deutsch B1 is "Başla", next lesson, all lessons, decks. The focus goes to the title of the lesson and of the list.
- **About:** short, no "coming soon" there or on the other pages. The disclaimers are visible.
- **Light and dark, TR and EN:** texts fit, umlauts and Turkish characters are correct.

---

# Round 2

**Verdict: APPROVE.** Points 1 to 8 are done. One small thing should still be fixed (9), one idea for later (10).

Fresh build with all 20 lessons. Home, Deutsch B1 and the list in five states: TR 375 x 629 and 1280px, EN 320 x 568 dark, EN 375px with 200% text. All 20 lesson pages: TR 320px, TR 375px dark, TR 375px with 200% text, EN 320 and 375px. The result in six cases (all right, all wrong, all lessons done). axe found nothing on any of them, and no page scrolls sideways. Not tested: a real iPhone or Safari, Firefox, a real screen reader.

## The changes

- **Next lesson:** after "Satzbau" comes "Perfekt ve Präteritum", after the cases the adjectives. That is a way one can learn along. Small line, title and "Derse başla" are the same on home, Deutsch B1 and the result, so people recognize it. It is still quieter than today's cards.
- **Titles:** the German name first is right, people know it from their course. In TR about half of them take two lines at 375px, that is fine.
- **List with 20:** 4.6 screens at 375px, but quicker to scan than before. The check marks stand on one edge, and the descriptions now say what is inside.
- **First visit:** both sections are still in view at 375 x 629.
- **Four topic lessons:** 7 to 8 screens, about a third of it ready phrases, reached with the jump link. No broken words, all tables fit at 320px.

## "Schreiben": keep it as it is, nothing has to fold or go

It has 9.8 screens at 375px (TR). The rules end after 5, like in the other lessons, and the rest is a collection to look things up. The jump link leads there in one tap. Folding would hide the letters, which are the reason to come back.

## Left

### 9. `suggestion`, please do it: the title of "Schreiben" is torn in Turkish (`schreiben.json`)

"Schreiben: e-" stands on the first line and "posta ve mesaj" on the second, at 320, 375 and 390px, as the largest text of the page. Fix: a non-breaking hyphen (U+2011) in "e‑posta" in the title.

### 10. `suggestion`, for later: a letter as a letter

The first and the last group are complete letters, but they are shown as five separate sentences with five copy buttons. Nobody copies a letter in five steps, and it does not look like one. One box per letter, with line breaks, one copy button and the translation below, would teach the form at a glance and be shorter. It needs a change of the data model, so not in this milestone.
