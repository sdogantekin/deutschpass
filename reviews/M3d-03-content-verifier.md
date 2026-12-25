# M3d-03 content verification: second examples, batch 2

## Round 1

Verdict: `CHANGES_REQUESTED` (4 cards)

Read: all 240 cards in bildung, gesundheit, wohnen, reisen, freizeit, einkaufen: German, mark, TR, EN, next to the word, meaning, article, plural, forms, and first example.

### Must fix

1. **reisen-022:** not exact. Cars pay nothing on German motorways, lorries pay a toll; "die meisten" fits neither. A sentence without a fact:
   - marked: `Vor den Feiertagen sind die [Autobahnen] immer voll.`
   - tr: `Bayram tatillerinden önce otoyollar hep çok kalabalık oluyor.`
   - en: `The motorways are always busy before public holidays.`
2. **einkaufen-025:** "frische Luft" is another sense than "taze" on the card, and the TR ("tertemiz") does not show the word.
   - marked: `Die Milch ist nicht mehr [frisch], sie riecht komisch.`
   - tr: `Süt artık taze değil, tuhaf kokuyor.`
   - en: `The milk isn't fresh any more, it smells funny.`
3. **einkaufen-032:** "sich eine Reise geleistet" means "treated myself", the card says "parası yetmek". In the meaning of the card, people say the past with "konnte", so the infinitive is right here.
   - marked: `Früher konnten wir uns keinen Urlaub [leisten].`
   - tr: `Eskiden tatile çıkmaya paramız yetmezdi.`
   - en: `In the past, we couldn't afford a holiday.`
4. **freizeit-009:** TR says "are already coming", the German says "as early as five".
   - tr: `İlk misafirler daha saat beşte geliyor.`

### Optional (stiff or not exact)

5. **wohnen-004:** sounds made up for the plural.
   - marked: `Viele [Mietverträge] sind schwer zu verstehen.`
   - tr: `Birçok kira sözleşmesini anlamak zor.`
   - en: `Many rental contracts are hard to understand.`
6. **wohnen-005:** more natural order.
   - marked: `Wir sind in zwei Jahren schon dreimal [umgezogen].`
7. **reisen-031:** the fact is right (nine neighbours); "Grenzen zu" is more usual.
   - marked: `Deutschland hat [Grenzen] zu neun Ländern.`
8. **reisen-006:** EN preposition.
   - en: `There are good connections to the south from Frankfurt.`
9. **freizeit-012:** "trotz Regen" is colloquial; the genitive fits the lesson level and the other cards.
   - marked: `Das Straßenfest hat trotz des Regens [stattgefunden].`
10. **gesundheit-024:** "bıçakla yaralandım" sounds like an attack.
    - tr: `Yemek yaparken bıçakla elimi yaraladım.`
11. **gesundheit-021:** same word as on the card.
    - en: `The consultation hours are on the sign on the door.`
12. **gesundheit-037:** "so" is not "also" here.
    - en: `You take this pill on an empty stomach, that is, before breakfast.`

### Special cases

- **8 nouns in the singular:** agreed, all eight sentences are natural.
- **Another sense:** gesundheit-035 (laugh, works the same in TR and EN), wohnen-024 ("calm" is on the card), and bildung-036 (same word, "neugierig auf") are fine. einkaufen-025 and einkaufen-032: see above.
- **Facts:** wohnen-007 is right (by law, three months' rent without the additional costs is the maximum, and it is usual). reisen-031 is right. reisen-022: see above. All three from my own knowledge, not looked up.
- **Bayan/Bay:** no second example in these six decks has a surname.

### Fine

- The other 228 cards: correct, natural, B1 or below, translations fit.
- By script: apart from the 8 nouns, every noun marks its plural (wohnen-021 in the dative, "Umzügen"); every verb marks its participle, except gesundheit-009 with the Präteritum "fühlte"; no sentence twice in the nine decks; no em or en dashes; all `draft`; apart from `second` nothing differs from git HEAD.
- `npm run validate:content` passes.

### Not verified

- Copying: nothing looks like exam or dictionary text to me, but I compared with no source.
- No native speaker read the texts. Lint, tests, build, and the card screen were not checked.

## Round 2

Verdict: `APPROVE`

All 12 texts (must-fix and optional) are in, word for word. I read the 12 cards again as a whole: German, TR, and EN fit together, and the mark is on the right word. A script compared all 240 cards with git HEAD: only `second` is new. `npm run validate:content` passes. The limits under "Not verified" stay.
