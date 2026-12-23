# M2-10 content verification, part 1: Arbeit, Wohnen, Gesundheit, Alltag

## Round 1

Verdict: `CHANGES_REQUESTED`

All 160 cards were read in full: every field, not a sample. The decks are good. One card must change (gesundheit-019). The rest is optional.

### Checked

- **Validation:** `npm run validate:content` passes ("Content is valid.").
- **By script:** 40 cards per deck, all `draft`, `deckId` right, no em or en dashes, longest German example 12 words. 92 nouns, 42 verbs, 16 adjectives, 3 adverbs, 7 phrases.
- **Dictionary:** the 153 single words and the feminine forms were fetched from DWDS on 2026-12-23. I compared the entries with the cards by reading. Articles, plurals, past forms, participles, and auxiliaries match. "Nur im Singular" and "Plural selten" were also checked for the single meanings, not only in the head of the entry.
- **Feminine forms:** 12 nouns for people, all with the field, none missing. All 12 are common, so none should go.
- **By reading, all 160:** German of the examples (preposition, case, word order), both translations against the German, Turkish suffixes, "siz" and "sen", British spelling, order.
- **Cards that look the same:** by script over these four decks and Behörden, no two cards share a Turkish or English meaning, and no word appears twice.
- **Law, work, health:** no example gives a deadline, an amount, a legal rule, or medical advice. Only gesundheit-005 is a little out of date (see below).
- **Originality:** the examples were compared by script with the sentences in the owner's word list. None is copied. arbeit-020 contains a very common short sentence that is also in the list ("Die Firma sucht neue Mitarbeiter"). No change needed.

### Blocking

1. **gesundheit-019 Überweisung.** "Sie" in the example refers to nobody, so the sentence cannot be understood alone, and the Turkish has no subject at all. "Sevk verdi" is not idiomatic either: the paper is a "sevk kâğıdı", the action is "sevk etmek".
   - `tr`: `sevk, sevk kâğıdı (başka bir doktora)`
   - `exampleDe`: `Meine Hausärztin hat mir eine Überweisung zum Hautarzt gegeben.`
   - `exampleTr`: `Aile hekimim bana cilt doktoru için sevk kâğıdı verdi.`
   - `exampleEn`: `My GP gave me a referral to the dermatologist.`

### Optional, recommended

- **arbeit-021 kündigen:** show who is dismissed, and add the third everyday use, because the word cannot have a second card (die Wohnung kündigen).
  - `tr`: `istifa etmek, (birini) işten çıkarmak, (sözleşmeyi) feshetmek`
  - `en`: `to hand in one's notice, to dismiss, to terminate (a contract)`
- **wohnen-009 Besichtigung:** "gezip görme" is stiff, and "Zu der" stresses one certain viewing.
  - `tr`: `(evi, daireyi) gezme`
  - `exampleDe`: `Zur Besichtigung kamen mehr als dreißig Leute.`
- **wohnen-010 Heizung,** `exampleDe`: `Die Heizung im Bad wird seit gestern nicht mehr warm.` This is the usual way to say it. The translations stay.
- **wohnen-027 Strom,** `exampleTr`: `Fırtınadan sonra elektrikler iki saat kesikti.` Better word order.
- **gesundheit-005 Rezept:** most prescriptions are electronic today, so people rarely collect one.
  - `exampleDe`: `Für dieses Medikament brauchen Sie ein Rezept vom Arzt.`
  - `exampleTr`: `Bu ilaç için doktordan reçete almanız gerekiyor.`
  - `exampleEn`: `You need a prescription from the doctor for this medicine.`
- **gesundheit-011 sich erkälten,** `exampleTr`: `Üstüne bir ceket al, yoksa üşütürsün.` The German has "eine Jacke", not "your jacket".
- **alltag-005 sich kümmern,** `tr`: `ilgilenmek, bakmak (birine, bir işe)`. "İlgilenmek" alone also means "sich interessieren", which may come in part 2.
- **alltag-029 verschlafen,** `exampleDe`: `Tut mir leid, dass ich zu spät komme, ich habe verschlafen.` This is the usual phrase for an apology, and useful for the exam.

### Optional, small

- **arbeit-010 Vertrag,** `exampleTr`: `Sözleşmeyi imzalamadan önce baştan sona, sakince okuyun.` Avoids "imzalamadan … etmeden".
- **arbeit-038 befristet,** `tr`: `süreli, belirli süreli (sözleşme, iş)`. "Belirli süreli" is the usual term for contracts.
- **wohnen-034 lüften,** `en`: `to air (a room)`.
- **wohnen-040 Wohngemeinschaft:** name the short form, which people really use. `tr`: `ev arkadaşlarıyla paylaşılan ev (WG)`, `en`: `shared flat (WG)`.
- **gesundheit-007 Krankenkasse,** `exampleEn`: `Which health insurance company would you recommend?`
- **gesundheit-021 Sprechstunde,** `exampleTr`: `Doktor rahatsız olduğu için bugün hasta kabul edilmiyor.` Avoids "hasta" with two meanings.
- **alltag-001 Alltag,** `exampleEn`: `In my everyday life, I speak almost nothing but German.`
- **alltag-021 Geschirr,** `exampleTr`: `Partiden sonra her yer bulaşık doluydu.` "Bulaşık" already means dirty.
- **Order:** useful words come first in all four decks. One suggestion: move wohnen-036 (zur Miete wohnen) up, after wohnen-004. It keeps its id.

### Singular-only words

Recommendation: keep `"only": "singular"` for all four. The head of the DWDS entry lists a plural, but the note at the meaning on the card supports the choice:

| Card | DWDS, at this meaning | Recommendation |
|------|-----------------------|----------------|
| alltag-001 Alltag | "Plural selten" | Keep singular only |
| arbeit-018 Teilzeit | "Plural selten" | Keep singular only |
| alltag-020 Wäsche | "nur im Singular" | Keep singular only |
| alltag-021 Geschirr | "nur im Singular" | Keep singular only |

Rule for part 2: look at the note at the meaning, not only at the head of the entry. wohnen-038 Umgebung also has "Plural selten", but "Umgebungen" is normal enough to show. Keep it.

### Answers to `M2-10-uncertain.md`

| Item | Answer |
|------|--------|
| Verantwortung, Lärm, Fieber, Ernährung | Keep singular only. The plural is rare or not useful for learners. |
| Strom | Keep. DWDS says "nur im Singular" for electricity. |
| Möbel, Kenntnisse | Keep plural only. Slightly strict, but it is how people use them. Same choice as Unterlagen in the pilot deck. |
| Vorgesetzte, Verwandte | Right. The card shows "die Vorgesetzten" with the article, so the form with "-n" is correct. |
| kündigen | Both meanings must stay. Better with the brackets above. |
| ausziehen, umziehen | Fine without clothes. The brackets make the meaning clear. |
| abschließen | "To lock" is right here. If "to complete" matters for Bildung, use a phrase there, for example "eine Ausbildung abschließen". |
| nüchtern | Fine. "Sober" would only distract in this deck. |
| Überweisung, überweisen | Fine as two cards. See blocking 1 for the text. |
| inzwischen | Both meanings are right, in this order. |
| Nebenkosten | "Yan giderler" is right. |
| Wohngemeinschaft | The description is right. Add "WG". |
| schwindelig | Good solution. |
| Feierabend | Good. "İş çıkışı" is the natural word. |
| Level | Keep all seven (D37). People meet each of them. Those in Arbeit are at the end of the deck, where they belong. |

One more word with a second meaning, not in the list: gesundheit-005 Rezept is also a recipe. Leaving it out is right here, but Freizeit and Einkaufen cannot have a card for it.

### For part 2

These would clash with cards here: "stornieren" with alltag-017 absagen ("iptal etmek"), "sich interessieren" with alltag-005 ("ilgilenmek"), "Umwelt" with wohnen-038 Umgebung ("çevre"). They need a different or longer meaning.

### For the human

Nothing must be decided. How natural the Turkish sounds is my judgement, and the owner has the last word, as with the pilot deck.

### Not verified

- Only DWDS was used, not Duden. The 7 phrases were judged by reading only.
- The B1 level is my judgement. I did not compare with official word lists.
- That prescriptions are mostly electronic is from my own knowledge, not looked up.
- The decks of part 2 were not read or compared.

## Round 2

Verdict: `APPROVE`

The blocking point is fixed, and all optional suggestions were applied as written. No new problems.

- **Changed cards:** arbeit-010, 021, 038; wohnen-009, 010, 027, 034, 040; gesundheit-005, 007, 011, 019, 021; alltag-001, 005, 021, 029 were read again in full. Each has the exact text from round 1, and the three languages still agree. wohnen-036 now follows wohnen-004 and keeps its id.
- **Nothing else changed:** proved by script. I put the old texts and the old position of wohnen-036 back into a copy, and the checksums of all four files are then the same as in round 1.
- **Status and validation:** all 160 cards are `draft`. `npm run validate:content` passes.
- **New meanings:** they clash with no other card in the nine decks.
