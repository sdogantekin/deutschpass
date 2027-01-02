# M5-07k content review, round 1

Verdict: **CHANGES_REQUESTED**. The German is correct and the key is right. Three small things must change (1 to 3), the rest is advice.

## Checked

All four files in `content/b1/texts/`, in full: 17 paragraphs in three languages, 16 questions, 28 words (16 own, 12 cards).

**Blind test:** 16 of 16 answers agree with the key.

- Possible without the text:
  - `termin-heizung-1` and `schwimmbad-ohne-bargeld-1`: the title gives the answer.
  - `radiotipp-fenster-1` to `-4`: for anyone who knows how to air a home in winter.
- By matching words only: `durchsage-am-bahnhof-4` and `radiotipp-fenster-4`.
- Wrong choice that can be defended: one, see finding 2. "Sein Team hat abends weniger Arbeit" (`schwimmbad-ohne-bargeld-2`) is true, but clearly not the main reason, so it is a good trap.

## Must change

1. **`durchsage-am-bahnhof.json`, words, `voraussichtlich`:** "as expected" and "beklendiği üzere" mean "wie erwartet", which is something else.
   - TR: `tahminen, büyük ihtimalle`
   - EN: `probably, expected to`
2. **`radiotipp-fenster.json`, question 2, wrong choice "Die Luft wird zu trocken.":** true in real life, since cold winter air dries a room. A learner who knows this can defend it.
   - Choice: `Man muss weniger heizen.`
   - Explanation TR: `[mehr bezahlen] ile [teurer werden] aynı sonucu anlatır. Pencere hep aralık kalırsa daha az değil, daha çok ısıtmak gerekir.`
   - Explanation EN: `[mehr bezahlen] and [teurer werden] describe the same result. With a window always open a little, you need more heating, not less.`
3. **`durchsage-am-bahnhof.json`, words, card `reisen-004` (Gleis):** the card has only "peron / platform", but in "ein Baum auf den Gleisen" it means the tracks. The text uses both meanings.
   - Best in the card (`content/b1/decks/`), which helps there too: TR `peron, ray`, EN `platform, track`
   - Or an own word here instead of the card: das Gleis, Gleise, with the same meanings

## Should change

4. **`radiotipp-fenster.json`, paragraph 4, TR:** "para biriktirirsiniz" is putting money aside. Here it is spending less: `Böylece hem tasarruf edersiniz hem de eviniz nemlenmez.`
5. **`termin-heizung.json`, question 1, explanation:** the appointment is moved, not cancelled.
   - TR: "iptal oluyor" becomes `Perşembe günkü randevu erteleniyor ve Frau Sommer iki yeni gün öneriyor.`
   - EN: "is off" becomes `The appointment on Thursday is postponed, and Frau Sommer suggests two new days.`
6. **`schwimmbad-ohne-bargeld.json`, EN:**
   - Paragraph 3: "when I don't come along" becomes `if I don't come along`
   - Paragraph 1: "and then decide again" becomes `and then make a new decision`
7. **`termin-heizung.json`, paragraph 2, EN:** in "it has to be repaired", "it" points to the bedroom. `if the bedroom does not get warm, this has to be fixed quickly.`
8. **`durchsage-am-bahnhof.json`, question 4:** almost a copy of the sentence in the text. `Wer mit dem Fahrrad unterwegs ist, kann auch den Bus nehmen.` (still false) needs understanding.
9. **`durchsage-am-bahnhof.json`, paragraph 1:** two sentences are more natural and give the voice a pause: `Achtung an Gleis vier! Eine Durchsage für alle Fahrgäste nach Kassel:` and then `Der Zug ...`

## For the human or the large batch

- **True or false:** every text has exactly one true and one false statement. Whoever notices gets the second one for free. Mix this in the next 20 texts.
- **Titles:** they should not give away the answer to "Worum geht es?". For the mail, for example `Ihre Heizung im Schlafzimmer` (TR `Yatak odanızdaki kalorifer`, EN `The heating in your bedroom`).
- **"halb sechs":** a real station would say "siebzehn Uhr dreißig". It is there on purpose and worth keeping, since it trains a typical trap.
- **Dates in the mail:** they do not matter. No year is shown, and the days agree with each other (3 November a Monday, 11 a Tuesday, 12 a Wednesday, as in 2025 and 2031). In 2027, 11 November is a Thursday, which only someone with a calendar would notice. To be safe, drop the dates: `nächste Woche Dienstag` and `Mittwoch`.
- **Validation:** `npm run validate:content` passes, but it does not read `content/b1/texts/` yet, so the pass says nothing about these files.

## In order

- German: no mistake found, level B1, right tone for each kind. The announcement is rather A2 to B1, good as a start.
- All 19 `proof` quotes are in the text word for word and prove the answer.
- Words: articles, plurals, verb forms right. All 12 card ids exist, and no own word is already a card. Apart from `reisen-004` the cards fit.
- Brackets balanced, no em or en dashes, all four files `draft`.
- Facts: airing (heating off, wide open, 5 to 10 minutes) is the usual advice. Cash: a pool without cash is realistic, and the text offers a way to pay in cash.
- Listening: numbers are written as words. Both texts were rendered with the macOS voice "Anna": about 27 and 41 seconds, short enough to hear once.
- Persons and firms: nothing negative is said about anyone.

## Not verified

- How the texts sound: I measured the length but cannot listen. Please hear "Sie arbeiten den ganzen Tag?", where only the melody shows the question, on the phone.
- The advice on airing, against an official page: the page I tried returned nothing. It rests on general knowledge.
- Whether a town pool may refuse cash by law: not checked. The text does not claim it.
- Whether a real "Hausverwaltung Lindenhof" or "Schwimmbad Auental" exists: my web search returned no usable result. Lindenhof is a common name, so a real firm is possible, but harmless.
- Originality: nothing reminds me of a task from telc, Goethe, or another provider, but I did not compare with their material.

# Round 2

Verdict: **APPROVE**. Nothing left that would harm a learner.

## Findings of round 1

All fixed: 1 `voraussichtlich`, 2 dry air (the question is new), 3 card `reisen-004` now "peron, ray" / "platform, track", 4 `tasarruf`, 5 postponed instead of cancelled, 6 and 7 English wordings, 8 bicycle question, 9 two sentences at the start of the announcement.

Also taken in: new titles for the mail and the article, no dates in the mail, and a different mix of true and false (announcement true/false, radio false/false, article false/true, mail true/true).

## Blind test

With the text, all 16 answers agree with the key.

Radio questions without the text:

| Question | Guess | Result |
|---|---|---|
| 1 | what she did wrong before and does differently now | right, from the kind of text: a tip |
| 2 | high heating bill | **wrong**, so this one needs listening |
| 3 | false | right, if you know that airing is shorter in winter |
| 4 | false | right, if you know that you air after a shower |

Better than before: question 2 and its order (zuerst, später) cannot be guessed, and 3 needs both numbers from anyone without this knowledge. The new titles give nothing away. `durchsage-am-bahnhof-4` and `termin-heizung-4` no longer copy the text, and no wrong choice can be defended.

## New radio text, in full

- German: correct, level B1, sounds spoken and personal. 120 words, fine to hear once.
- No question without a question word any more, so nothing depends on the melody of the voice.
- Facts: a cold wall behind a wardrobe getting damp is a typical result of a window left open a little. Five minutes in winter and ten in autumn fit the usual advice (general knowledge, no official page checked).
- TR and EN complete and true, apart from suggestion 1. Proofs are in the text word for word. Words and cards fit.
- All files: brackets balanced, no em dashes, still `draft`. `validate:content` passes, but still does not read the texts.

## Suggestions, not needed for approval

1. `radiotipp-fenster.json`, paragraph 3: "Heute" means "nowadays" here. TR `Artık farklı yapıyorum:` instead of "Bugün", EN `Now I do it differently:` instead of "Today".
2. `termin-heizung.json`, paragraph 2, EN: `Thank you for your e-mail yesterday.` instead of "of yesterday".
3. Card `reisen-004`: both examples show only the platform. An example with the tracks would help, for example `Auf den [Gleisen] liegt ein Baum.`

Still not verified: how the voice sounds on the phone, and the points listed in round 1.
