# M2f-01 content verification: descriptions of the 9 decks

## Round 1

Verdict: `CHANGES_REQUESTED`

Every description is true for its deck. Three Turkish sentences must change (einkaufen, bildung, reisen), because it is not said what is useful. The rest is optional.

### Must change

1. **einkaufen, TR:** "kullan" has no object (use what?), while the English says "Use these". "Bedenini sorarken" can also be read as "asking about your body".
   - TR: `Beden sorarken, fiyat karşılaştırırken ya da bir şeyi iade ederken işine yarayacak kelimeler.`
   - EN stays.
2. **bildung, TR:** "lazım olur" has no subject. Under the title "Eğitim" it reads as "education is needed". "çocuğunun" also assumes that the reader has a child.
   - TR: `Kursta, meslek eğitiminde ve veli toplantısında lazım olacak kelimeler.`
   - EN, to match (also avoids the double possessive "your child's parents' evening", and uses the term of the cards): `Words for class, vocational training, and parents' evenings.`
3. **reisen, TR:** the same missing subject in "işine yarar".
   - TR: `Tren geciktiğinde, yolunu kaybettiğinde ya da kalacak yer ayırtırken işine yarayacak kelimeler.`
   - EN stays.

### Optional

- **behoerden:** three commands can be read as tasks for the user, and "understand the official letter" is close to a promise. D53 asks when the words are useful.
  - TR: `Randevu alırken, form doldururken ve resmî yazıları okurken işine yarayacak kelimeler.`
  - EN: `Words for booking appointments, filling in forms, and reading official letters.`
- **alltag, TR:** "kadar" makes the "from ... to" easier to read: `Ev işlerinden arkadaşlarla yapılan planlara kadar her gün karşına çıkan kelimeler.`
- **arbeit, TR:** "iş" three times: `İş ararken, görüşmede ve işyerinde lazım olacak kelimeler.` "işyeri" matches the spelling in the question catalog translations and the glossary. The TDK dictionary writes "iş yeri", as far as I know (not looked up).

### True for the deck

| Deck | Words that prove each part |
|---|---|
| alltag | chores: Haushalt, aufräumen, Wäsche, Geschirr. Plans with friends: Verabredung, Vorschlag, absagen, Bescheid sagen |
| arbeit | job hunting: Stelle, sich bewerben, Lebenslauf. Interview: Vorstellungsgespräch. Workplace: Kollege, Besprechung, Schicht, Überstunde |
| behoerden | appointment: Termin, einen Termin vereinbaren. Form: Formular, ausfüllen. Letter: Bescheid, Frist, ablehnen, Widerspruch |
| bildung | class: Unterricht, Teilnehmer, Volkshochschule. Training: Ausbildung, Auszubildende. Parents' evening: Elternabend |
| einkaufen | size: Größe, passen, anprobieren. Prices: vergleichen, günstig, Rabatt. Taking back: zurückgeben, umtauschen, Quittung |
| freizeit | weekend: Ausflug, sich treffen, unternehmen, Veranstaltung. Hobbies: wandern, Radtour, Instrument, Chor, Verein |
| gesundheit | hurts: wehtun, Schmerz. Doctor: Praxis, Hausarzt, Sprechstunde. Pharmacy: Rezept, Medikament, einnehmen. A&E: Notaufnahme, Notfall |
| reisen | late: Verspätung. Lost: sich verlaufen. Place to stay: Unterkunft, buchen, übernachten |
| wohnen | finding: Besichtigung, Mietvertrag, Kaution. Moving: umziehen, einziehen, Umzug. Broken heating: Heizung, kaputt, Vermieter |

### Language and form

- **British English:** "flat" and "A&E" fit. The glossary sets British spelling, the cards use "flat" throughout wohnen, and gesundheit translates Notaufnahme as "accident and emergency (A&E)".
- **Meaning, TR and EN:** the same in all nine, also with the replacements above.
- **Address:** "sen" form everywhere. No exam is mentioned, no em or en dash.
- **Nothing else changed:** by script, all 9 files without `description` are identical to git HEAD (cards, statuses, order). 4 added lines per file, none removed.
- `npm run validate:content` passes at this moment.

### Not verified, or to decide

- `description` has no status of its own, so nothing in the file says that it is a machine-made draft. The human should read the 9 pairs before release.
- D53 says "with the number of words", but no description names a number. That is better in the text (it would go out of date), if the screen shows the number itself. The screen is still in progress.
- How the texts wrap at 375px. The longest replacement is reisen TR, 95 characters.
- No native speaker has read the texts.

## Round 2

Verdict: `APPROVE`

- **The three required changes are done.** All now say what is useful:
  - bildung (TR and EN): as proposed.
  - einkaufen, TR: "iade yaparken" instead of "bir şeyi iade ederken". Shorter, natural in a shop, same meaning as "take something back".
  - reisen, TR: "gecikince" and "yolunu kaybedince" instead of the "-diğinde" forms. Same meaning, natural next to "ayırtırken".
- **alltag and arbeit, TR:** the optional proposals were used as written.
- **behoerden stays:** accepted. It was optional, the text is true for the deck, and the reason (variety in the list) is sound.
- **Nothing else changed:** by script, all 9 files without `description` are identical to git HEAD, and every card is still `draft`. The other four descriptions are the same as in round 1.
- **Form:** the longest text is reisen TR with 86 characters (limit 90). No em or en dash. `npm run validate:content` passes.

Still open from round 1: the human reads the 9 pairs before release, and the look on the screen belongs to M2f-02.
