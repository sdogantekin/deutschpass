# M3f-03 content verification: pilot (deck `meinung`, lesson `trennbare-verben`)

## Round 1

Verdict: `CHANGES_REQUESTED` (4 cards; the lesson and the order are fine)

Read: all 40 cards field by field, and the whole lesson with tables and exercises, in German, TR, and EN.

### Must fix

1. **meinung-029, the obvious word is missing:** a deck called "Meinung" has no card for "die Meinung" (alltag-018 has only the phrase "meiner Meinung nach"). It replaces "der Standpunkt", which is rarer and has nearly the same meaning. The id can stay, because the deck is not published yet.
   - de `Meinung`, noun, article `die`, plural `Meinungen`, tr `fikir, görüş`, en `opinion`
   - exampleMarked: `Kannst du mir ehrlich deine [Meinung] sagen?`
   - exampleTr: `Bana fikrini dürüstçe söyleyebilir misin?`
   - exampleEn: `Can you tell me your honest opinion?`
   - second marked: `Zu diesem Thema gibt es viele [Meinungen].`
   - second tr: `Bu konuda birçok farklı görüş var.`
   - second en: `There are many opinions on this topic.`
2. **meinung-027 `sondern`:** "aksine" means "on the contrary", and so does "tersine". Neither fits "Kaffee, sondern Tee". Turkish says exactly this with "değil de" ("kahve değil de çay").
   - tr: `(biri) değil de (öbürü)`
3. **meinung-026, second example:** "Eskiden farklı olarak" is wrong Turkish, because "eskiden" means "formerly".
   - tr: `Eskinin aksine bugün neredeyse her gün yemek yapıyorum.`
4. **meinung-014 `obwohl`:** "-e rağmen" after a noun is "trotz", the typical mix-up. The clause needs "-mesine".
   - tr: `-dığı halde, -mesine rağmen`

### Optional

5. **meinung-031, second example:** correct, but stiff.
   - marked: `Sie hat ihre Meinung gut [begründet].`
   - tr: `Fikrinin gerekçesini iyi açıkladı.`
   - en: `She gave good reasons for her opinion.`
6. **meinung-036 `allerdings`:** "yalnız" also means "alone" and "only", and "yalnız ancak" is clumsy.
   - tr of the card: `ancak, ne var ki`
   - second tr: `Seve seve gelirim ama sekizden önce gelemem.`
7. **meinung-016, second example:** without a comma it reads as "last night".
   - tr: `Dün, gece yarısına kadar tartıştık.`
8. **meinung-017, first example:** "konusu üzerine" is not in the German.
   - exampleTr: `Filmden sonra uzun uzun tartıştık.`
9. **A second useful phrase, "dagegen sein":** it could replace meinung-025 `ähnlich`, which is the word furthest from the topic.
   - de `dagegen sein`, phrase, tr `karşı olmak (bir şeye)`, en `to be against it`
   - exampleMarked: `Wer ist für den Vorschlag, und wer [ist dagegen]?`
   - exampleTr: `Kim öneriden yana, kim karşı?`
   - exampleEn: `Who is for the suggestion, and who is against it?`
   - second marked: `Meine Eltern [waren] zuerst [dagegen].`
   - second tr: `Annemle babam başta buna karşıydı.`
   - second en: `My parents were against it at first.`

### Doubts of the writer

- **meinung-033 as adverb:** right. Duden has two entries, adverb and adjective; the meaning on the card and both examples are the adverb. (DWDS lists only the adjective.)
- **meinung-027:** see 2.
- **meinung-030 as a title:** fine, people learn it as a pair, and `saetze-verbinden` teaches pairs too.

### Lesson `trennbare-verben`: no findings

- **Source:** mein-deutschbuch.de, "Trennbare Verben", read in full. It confirms: a stressed prefix separates, an unstressed one does not; the prefix goes to the end of a main clause; ab, an, auf, aus, ein, mit, zu always separate; be, emp, ent, er, ge, ver, zer never do, **"emp" included** (empfangen, empfehlen, empfinden); über and um can do both. The page also lists hinter and miss as inseparable: rare at B1, leaving them out is fine.
- **DWDS** confirms "überweist, hat überwiesen", "zieht um, ist umgezogen", "kommt an, ist angekommen", and "empfiehlt, hat empfohlen".
- **From my own knowledge**, not on these pages: one word at the end after a modal verb and in a subordinate clause, and "ge" in the middle in the Perfekt. Both are standard rules and agree with our lessons `satzbau` and `vergangenheit`.
- **Exercises:** each has exactly one right answer. In 1, "auf" is possible grammar, but "Mir ist kalt" rules it out. In 4, both right orders are listed and there is no third one.
- **Tone and length** match the other lessons, the Turkish is natural, no needless notes.

### Order

All 18 changed values and the 3 (order) of the new lesson match the table in D67, no number is used twice. The diff of the 18 files has only the line `order`.

### Fine

- The other cards: right word, article, plural, `forms`, kind of word, and translations; both examples natural.
- No word stands in two of the ten decks (compared by script); all 40 cards and the lesson are `draft`.
- `npm run validate:content` passes. My new texts have not been through it.

### Not verified

- Copying: nothing looks like exam or dictionary text to me. I compared with no source, also not with the list from telcwords.com.
- Not every card was looked up in a dictionary. Entries read: Folge, Kompromiss, Standpunkt, Zweifel, diskutieren, einverstanden, empfehlen, recht haben, sinnvoll, wahrscheinlich, widersprechen, überzeugen.
- No native speaker read the texts. Lint, tests, build, and the pages were not checked.

## Round 2

Verdict: `APPROVE`

All 9 points, must-fix and optional, are in word for word. I read the 9 cards again as a whole.

- **meinung-029 `die Meinung`:** noun, "die", plural "Meinungen"; the first example has the singular, the second the plural. Right.
- **meinung-025 `dagegen sein`:** phrase, no article, plural, or `forms`; both parts are marked in both examples, the second is in the past. Right.
- No word stands in two of the ten decks (400 cards, by script). `npm run validate:content` passes.
- Sources of the deck and the lesson are added to `docs/sources.md`.

- Two rules that I had only from my own knowledge in round 1 are now confirmed by German Wikipedia, "Partikelverb": one word at the end of a subordinate clause ("dass du es aufstellst"), and "ge" after the prefix ("aufgestellt").

The limits under "Not verified" stay.
