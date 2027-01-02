# M5-07n: Texts and recorded voice on the site (D82), UI and accessibility review

## Round 1

**Verdict: APPROVE**

### How reviewed

- Code compared with a6d4c55, and the finished build of 2 January, 00:36, served on my own port and opened in headless Chrome. Nothing was published.
- Screens: B1 page (375 and 1280), list, listening text, reading text, question, answer, result, cards. Widths 320, 375, 640, and 1280, light and dark, text at 200 %, offline. Not every screen was seen in every combination. TR and EN were both seen.
- Lint and typecheck pass, all 2082 tests pass.
- **Not seen or heard:** no screen reader, no sound heard (muted), no Safari or Firefox, no real phone. The build has 14 of the 24 texts that are in the folder now, so the full list was judged from 7 of each kind. Zoom of 200 % was tried as a window of 640 by 400 and as doubled text size.

### Must

None.

### Should

1. **Voice and screen reader together** (`routes/b1-text.tsx`): the recording goes on after an answer and on the next question, while the focus moves to the explanation or the question. A screen reader and the German voice then speak at once. The site cannot know about a screen reader, but a click from the keyboard or a screen reader usually has `detail` 0, as `new-screen-guard.tsx` already uses. Pause then. Simpler: pause for everybody after an answer, since the explanation is to be read.
2. **Old value of the bar** (`listen-box.tsx`): while it plays, `aria-valuetext` keeps the place of the start. After "Daha yavaş" it still said "0 saniye, toplam: 39", while the screen showed 0:01 / 0:49. Somebody who comes to the bar hears a wrong time. Set it again on focus and on a change of the speed.
3. **Explanation behind the button:** after an answer in a listening text, the lower part of the explanation is under "Devam" (70 of 180 points at 375 by 667, also cut at 812). Scroll the whole box into view, with `scroll-margin-bottom` for the bar.
4. **After a loading error, the questions become the main button** (`text-start.tsx`), although nothing was heard. Count it as heard only once it plays.
5. **320 wide with text at 200 %:** "Listen" breaks into "List / en". Less padding at the sides of this button solves it.
6. **List with 24 texts:** reading and listening alternate in one long list, about 1800 points on a phone. Who wants only listening has to search. Two headings, "Okuma" and "Dinleme", with 12 rows each would be clear without a filter. The line with the kind under each title could then go.

### Small

- The sentence "Kısa Almanca metinler ve her biri için birkaç soru." stands on the B1 page and again on the list. The app already dropped it from the list.
- With large text, the speaker of an example stands below the translation. Below the German sentence would be closer to what it reads.
- "Metni göster" keeps its words when the text is open, and it closes again with every question. The arrow shows the state, so this is acceptable.

### Checked and good

- **B1 page:** the box fits between lessons and game, is outlined, and "Başla" stays the one filled button. On a phone its heading is in view without scrolling, its button just below the menu. On a wide screen it takes the whole row.
- **Flow:** situation, text or "Dinle", questions, result, text with translation, places of the answers, words. Understood without explanation. With few right answers "Tekrar dene" is the main button, else the next text.
- **Player:** 48 high, name "Kayıttaki yer", arrow keys move 10 seconds, Home and End work, focus is easy to see. Times follow the speed. Slower is a checkbox and changes the speed at once.
- **Focus:** goes to the question, then to "Doğru!" or "Tam olmadı" with the right answer, then to the next question and to the score. The round survives a change of the language. The sound stops when the user leaves.
- **Error:** in TR and EN, with role alert, next to the button that failed, and a second try is possible.
- **Cards:** speaker 44 by 44, in the same corner on both sides. At 320 and with text at 200 % nothing overlaps and nothing scrolls sideways. Space and Enter on a speaker play and stop and do not turn the card. Space on the word still turns it. A click with the mouse leaves the focus on the card.
- **Lines:** about 80 characters on a wide screen, at 18 px with good spacing. Slightly long, but fine for short paragraphs.
- **Letters and mails:** greeting, paragraphs, and the lines of the signature stand as in a real mail.
- **Dark:** all seen screens readable, bar and focus clear. Umlauts and Turkish characters are correct. The independence notice is in the footer of every seen page.

### Still to try

- VoiceOver on an iPhone and NVDA or TalkBack: the bar while it plays, and point 1.
- Safari on an iPhone: size of the knob, and sound with the silent switch.

### Still for the human

- People who cannot hear reach the text of a listening exercise only after all questions, as in the app.
