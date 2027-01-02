# M5-05 UI and accessibility review: B1 in the app

Verdict: **CHANGES_REQUESTED** (two must-fix)

Reviewed from the code only: all uncommitted files, compared with D76, `PROJECT.md`, and the site. No simulator, no screenshots, no screen reader. Word widths are measured with the bold system font of macOS, which is close to the one of the iPhone but not the same. Contrast is calculated. Lint, typecheck, and the 182 tests of the app pass here.

## Must fix

1. **Lesson tables break words at the normal text size** (`column-widths.ts`, `LETTER = 0.58` in `lesson-table.tsx`).
   - A column gets "number of letters x 0.58". Words with m, w, or capitals are wider, and the width is exact, so an iPhone moves the last letters to the next line.
   - Measured at 390 wide: "kommen" needs 67 points and gets 58, "nehmen" 62 of 58 (`imperativ`), "möchten" 68 of 65 (`modalverben`), "nachdem" 72 of 68 (`nebensaetze`), "während" 68 of 66 (`genitiv`), "Mo" 24 of 20 (`satzbau`). At 320 also "Nom." in `relativsaetze`, `adjektive`, and `faelle-und-pronomen`.
   - Fix: count m and w as about 1.5 letters and capitals as about 1.2, with about 0.6 per letter. Then a few tables at 320 are slightly too wide and scroll, which is better than broken words. Add a test with "kommen".
   - Check first in the simulator: lesson "Imperativ", first column.
2. **TalkBack takes the whole flashcard as one element** (`flashcard-view.tsx`; the same in `game-box.tsx`).
   - `accessible={false}` is not enough on Android: `Pressable` still sends `focusable: true`, and React Native then makes the view clickable and focusable (`setFocusable` in `ReactViewManager.kt`). Texts cannot take the focus on Android by themselves, so they belong to the card.
   - Result: word, forms, meaning, and four example sentences in one piece, called "disabled" after turning, and no way to go through them or to the meaning. In the box of the word game, a button without a name stands before "Play".
   - Fix: add `focusable={false}` to both. Touch still works, because it does not use that click. `question-image.tsx` of M5-04 has the same line.
   - Read in the installed React Native, not heard.

## Suggestions

1. **The word on the card breaks at large text** (`LETTER = 0.55` in `text.tsx`). Same cause as must-fix 1. At 200% (2.14), 51 different words on the cards are wider than the line at 320 and 15 at 375, for example "Anmeldung", "Bewerbung", "Besprechung", "Notaufnahme": the last letter goes to the next line. At the normal size none. 0.62 leaves about 10 in all places with `isLarge`, 0.64 leaves 2. One function for the width of a word could serve both files.
2. **Tables that scroll do not show it.** At 1.35 times, 26 of 96 tables are wider than the screen at 320; at the largest size all. The bar appears only while scrolling. Use `persistentScrollbar` (Android) and `flashScrollIndicators()` (iPhone) if the table is too wide.
3. **Tables lose their titles for screen readers.** Each cell is read alone, without its column; the site has a real table. React Native has none. A cheap help: start the name of a cell with its column title, where both are in the same language.
4. **"Copy" says not what** (`copy-button.tsx`). Every phrase has the same button. The site connects it with the sentence. Use `accessibilityHint={text}`.
5. **The language of the meaning is missing** on the back of the card (`backRef`), in the game (heading and translation), and in its result. The examples on the card have it. With a Turkish app on an English phone, an English voice may read Turkish. Add `accessibilityLanguage={language}`.

## Check in the simulator

- "Imperativ", "Modalverben", "Nebensätze", "Satzbau": tables at the normal size, at 320 and 390.
- Card "die Anmeldung" and "die Besprechung" at 200%, at 320.
- Game with 12 letters at 320: the boxes are 21 wide, a "W" has about 1 point of room. At 200% the boxes go into a second row; is it still clear that it is one word?
- Largest text: 3 letter keys in a row, 10 rows. The word is then out of view while choosing letters. Usable, but look at it.
- Card at 320x568 with the first accessibility size (1.79): question, "No", and "Yes" below each other stay fixed, and about 290 points remain for the card. If too tight, raise `MIN_HEIGHT`.
- Titles at 320: "Opinions and discussion" and "Nature and environment" need about 192 points in the header. During a session the name of the deck stands nowhere else.

## Only a real phone can show

- VoiceOver after "Show answer": the focus is sent while the card still stands on its edge (turned by 90 degrees). Does it land on the meaning, with the frame in the right place? If not, send it after the 250 ms.
- Building a sentence: the new focus and "put in place 2" come at the same moment. Are both heard?
- TalkBack: do "Letters", "Your sentence", and "Words" become extra stops? Does the focus move to the next word, "Right!", and the result?

## Checked and good (in the code)

- **Letter keys:** 44 x 48 at 320 with 4 between them, so one key every 48 points; 53 wide at 375. Smaller than 48 for a good reason: 30 letters, six in a row, all visible at 320x568 without scrolling (by calculation). Used keys stay in place and say "right" or "wrong".
- **Other tap areas** are at least 48 high. "No" and "Yes" have the same size, beside or below each other.
- **Contrast:** all text at least 5.4:1 in light and 6.9:1 in dark, also on tinted boxes.
- **Not only color:** letters, answers, words, and lessons have a sign, a dashed or full frame, or words. Learned words are in the text beside the bar. Hearts are full or empty, and the number is read out.
- **Layout:** no fixed heights for texts, except the sample word in the picture, which stops at 1.3. Bars lie below the scrolling part, safe areas are respected, and with very large text the bars scroll too.
- **Focus** is moved after turning, rating, guessing the last letter, answering, and at the end. Right and wrong letters are announced.
- **Reduced motion:** card, letters, hearts, scrolling, and confetti follow it.
- **Texts:** all through i18n, TR and EN, no em dashes, no "page" or "browser" in the texts used. No notes beyond those of the site. The text for a failed copy is the one for the app.
- **Independence note** at the end of the start screen of B1. Nothing looks official.

# Round 2

Verdict: **APPROVE**, if the simulator shows whole words in the tables (see below)

Read the changed code again; lint, typecheck, and the 191 tests of the app pass here. No simulator, no screen reader.

- **Must-fix 1 (tables) done in the code.** The letters of the phone are measured once and used for tables and texts. All letters of the content and of the texts are in the list, except "&", which uses the safe 0.65.
- **One doubt: the 2% of room** (`MARGIN` in `word-width.tsx`). The letters are measured at size 28, and the comment says that they are widest there on an iPhone. With the font of macOS it is the other way round: at 14 and 16, bold words are 3 to 7% wider than at 28 ("kommen" 4.7% at 14). I cannot tell from here whether the iPhone differs. Look at "Imperativ" ("kommen", "nehmen"), "Satzbau" ("Mo"), and "Nebensätze" ("nachdem") at 320 and 390, at the normal size. If a word breaks, measure at 14 or set `MARGIN` to 1.08.
- **Must-fix 2 (TalkBack) done:** `focusable={false}` in all three files. Touch still works in the code.
- **Suggestions done:** bar under wide tables, always visible, hidden from screen readers; language of the meaning; hint on "Copy"; column titles. 113 of 334 cells have no column title, because cell and title are in different languages. That is right: one text is read in one language.
- **Buttons** keep their height when the bar scrolls. "No" and "Yes" are still equal.
- **New faults:** none found. Small: the hint on "Copy" is German, but is read with the voice of the app or the phone. Acceptable, because the sentence stands right before it in German.

## Only a real phone can show

- VoiceOver: after "Show answer" the focus lands on the meaning, although the card is still turning.
- VoiceOver and TalkBack: when building a sentence, both the next word and "put in place 2" are heard.
- TalkBack: word, forms, meaning, and examples of a card are separate stops; no stop on the picture of the word game; a tap on the card still turns it.
- TalkBack: the focus moves to the next word, to "Right!", and to the result; "Letters", "Your sentence", and "Words" are not extra stops.
- VoiceOver: a wide table scrolls along when the focus moves to a cell outside the view.
- Android: whole words in the tables with the font of the phone, also with a font that the user has chosen.
- Voices: German for German, and Turkish for the meaning when the phone is in English.
