# M5-07j and M5-07k: Speaker on the cards, reading and listening (D82), UI and accessibility review

## Round 1

**Verdict: APPROVE, as a trial in the Dev app.** Suggestion 1 should be decided before the stores.

### How reviewed

- Code and two of the four text files, compared with 453f995. No simulator, phone, or screen reader: no voice was heard and no gesture was tried.
- Lint and typecheck pass, all 524 tests pass.
- Widths are read from the layout code, contrast is calculated from `theme.ts`.

### Must fix

None for the trial.

### Suggestions

1. **People who cannot hear (decide before the stores).** In a listening text, the only way to the written text is to guess all questions. Without a German voice, these texts are not offered at all. Hiding the text first is right for the exercise, but there should be a way out: for example the same small button "Metni göster" that reading texts have, on the questions of a listening text. With it, a phone without a German voice could offer these texts too, and the line about the missing voice could go. This changes the idea of the exercise a little, so it is a question for the human.
2. **Voice and screen reader at the same time** (`text-session.tsx`): the voice stops only when the text or the screen changes, not with the next question, an answer, or the result. For most people that is good, since they can answer while listening. With a screen reader, the focus moves to the question or the explanation, and both talk. Stop the voice at these moments if `isScreenReaderOn()`.
3. **Name of the speaker** (`speaker.tsx`): "Dinle: ..." holds the whole sentence and changes to "Durdur: ..." right when the voice starts. If the screen reader reads the new name, it talks over the voice, and in the wrong language. Listen to this with TalkBack. If it happens, keep the sentence out of the name while it plays.
4. **"Cevaplar metinde nerede?"** (`text-result.tsx`): shows the question and the quote, but not the right answer. For a Richtig/Falsch sentence, the learner no longer sees which one it was. Add the right answer between them.
5. **Subtitle twice:** "Kısa Almanca metinler ve her biri için birkaç soru." stands on the B1 tab and again at the top of the list, one tap later. Leave it out of the list.
6. **"Daha yavaş" while it plays** starts the text from the beginning. Understandable, but annoying near the end of a long text. Starting again at the current paragraph would be kinder.
7. **No sign of a press** on the speaker. The change to the stop sign is the only answer to a tap, so it depends on a fast start. It is set at once in the code, so this is small.

### Checked and good

- **Speaker:** 48 by 48, name and role, and the state is in the name and in the sign (loudspeaker or stop), not in the colour alone. Sign on its ground at least 6.0 : 1 in light and 7.3 : 1 in dark. The double tap of VoiceOver and TalkBack has its own way, and React Native's code passes it on.
- **Turning and swiping:** the tap of the speaker lies inside the gesture of the card, a drag still moves the card, and the hidden side takes no touches. The voice stops with the next card.
- **Main action:** listening starts with "Dinle" as the filled button, and after the first tap the questions take over. During questions only "Devam" is filled, disabled until there is an answer. After the result: next text, or try again if few were right.
- **Flow:** situation, text, questions, result with text, translation, and words. Nothing is saved, and nothing claims that it is.
- **Text while answering:** one tap opens it above the question, one tap closes it, and the question stays as it was.
- **Listening:** "Dinle" and "Durdur" on the same button, as often as wanted, also during the questions and at the end. "Daha yavaş" is a checkbox and keeps its state through the whole text. Never plays by itself, and stops when the user leaves.
- **Quotes:** German quotation marks and italics, marked as German for iPhones. In listening they come only at the end, so they give nothing away.
- **No German voice:** no speaker on the cards, listening texts left out of the list, one plain line that says why.
- **Texts in TR and EN:** natural, no em dashes. Turkish characters and umlauts are in the files correctly.
- **320 wide and largest text:** the speaker moves below the sentence when there is less than 160 points times the text size, and below a word that fills the line, so the text does not get smaller for it. Long words are held by `WholeWords`.
- **Reduced motion:** the speaker and the listening box do not move. Questions use the same slide as the lessons, which follows the setting.

### Still to see and hear on a phone

- Tap on the speaker on both sides of a card, a drag that starts on the speaker, and a fast double tap.
- TalkBack: does it read the new name over the voice (suggestion 3)?
- The silent switch of an iPhone, and a phone without a German voice.
