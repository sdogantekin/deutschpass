# M2-10 content verification, part 2: Reisen, Bildung, Freizeit, Einkaufen

## Round 1

Verdict: `CHANGES_REQUESTED`

All 160 cards were read in full: every field, not a sample. The quality is as good as in part 1. Two cards must change (bildung-020 and bildung-017). The rest is optional.

### Checked

- **Validation:** `npm run validate:content` passes ("Content is valid.").
- **By script:** 40 cards per deck, all `draft`, no em or en dashes, longest German example 11 words. 93 nouns, 47 verbs, 12 adjectives, 1 adverb, 7 phrases.
- **Dictionary:** the 153 single words and the feminine forms were fetched from DWDS on 2026-12-23, and I compared the entries with the cards by reading. Articles, past forms, participles, and auxiliaries match. The plurals match too, except bildung-020, where the plural belongs to another meaning.
- **Feminine forms:** 7 nouns have the field (Teilnehmer, Auszubildende, Zuschauer, Künstler, Schriftsteller, Kunde, Verkäufer). All are common. None is missing.
- **By reading, all 160:** German of the examples, both translations against the German, Turkish suffixes, "siz" and "sen", British spelling, order.
- **Clashes over all 9 decks (360 cards):** by script, no word appears twice, and no two cards share a Turkish or English meaning.
- **Law and money:** 25 cents for a bottle and the two-year guarantee as a shop's own offer are plausible. No example states a legal rule.
- **Originality:** compared by script with the owner's word list. Four short everyday sentences are similar (reisen-030, freizeit-020, einkaufen-018, einkaufen-025), none is the same. No change needed.
- **`docs/sources.md`:** the new sentence about DWDS is correct and fits my own check. Approved as it is.

### Blocking

1. **bildung-020 Studium, plural:** the card means studying at a university. For this meaning DWDS says "nur im Singular". "Studien" are research studies, so the card teaches a wrong plural. This is the same case as Strom and Ströme.
   - Remove `"plural": "Studien"`, add `"only": "singular"`.
2. **bildung-017 schwierig, `exampleTr`:** "Ödev" is homework, but the English says "task", so the two translations differ. "Den zweiten Teil der Aufgabe" is about an exercise.
   - `exampleTr`: `Alıştırmanın ikinci kısmını epey zor buldum.`

### Optional, recommended

- **reisen-008 ausfallen:** "yapılmamak" is a stiff meaning, and the example itself says "iptal oldu". It stays distinct from alltag-017, because "olmak" and "etmek" show the difference.
  - `tr`: `iptal olmak, yapılmamak (sefer, ders)`
  - `en`: `to be cancelled, to not take place`
- **bildung-014 Fach,** `tr`: `ders (matematik gibi), branş`. "Ders dalı" is not a usual expression.
- **bildung-019 eine Ausbildung abschließen,** `exampleDe`: `Nächstes Jahr schließt mein Neffe seine Ausbildung zum Koch ab.` The same form as in bildung-004 ("Ausbildung zum Elektriker").
- **bildung-030 Wortschatz:** a vocabulary grows, it does not "improve".
  - `exampleDe`: `Durch das Lesen ist mein Wortschatz viel größer geworden.`
  - `exampleEn`: `My vocabulary has grown a lot through reading.`
  - `exampleTr` stays.
- **einkaufen-035 Pfand,** `tr`: `şişe depozitosu, iade parası`. "Depozito" is the usual Turkish word for bottles. With "şişe" it stays distinct from wohnen-007 Kaution.
- **einkaufen-036 Regal:** a Regal is the whole piece of furniture. One board in it is a "Fach" or "Regalbrett", so "im unteren Regal" is loose German.
  - `exampleDe`: `Der Reis steht im Regal hinten rechts.`
  - `exampleTr`: `Pirinç arkada, sağdaki rafta duruyor.`
  - `exampleEn`: `The rice is on the shelf at the back on the right.`

### Optional, small

- **reisen-025 Kreuzung,** `exampleTr`: `Kavşaktan sola dönün, müzeyi göreceksiniz.`
- **bildung-022 sich konzentrieren,** `exampleTr`: `Yüksek sesle müzik çalarken konsantre olamıyorum.`
- **bildung-038 Auszubildende:** name the short form, as with WG. `tr`: `çırak, meslek eğitimi gören kişi (Azubi)`, `en`: `trainee, apprentice (Azubi)`.
- **freizeit-038 Künstler,** `exampleTr`: `Kafedeki resimleri genç bir sanatçı yapmış.` "Ait" can also mean that the artist owns them.
- **einkaufen-011 Kunde,** `exampleTr`: `Tatil günlerinden hemen önce her zamankinden çok daha fazla müşteri geliyor.` "Bayram" makes readers think of Turkish holidays.
- **Order:** sensible in all four decks. reisen-030 Ausland and reisen-036 Strand could come earlier, but nothing must move.

### Singular-only words

| Card | DWDS | Recommendation |
|------|------|----------------|
| einkaufen-027 Auswahl | Lists "Auswahlen", no note | Keep singular only. For the goods in a shop, all examples in DWDS are singular, and "Auswahlen" is hardly used. |
| einkaufen-035 Pfand | Lists "Pfänder / Pfande", no note | Keep singular only. DWDS has a separate meaning for the money you get back, and its example is singular. "Pfänder" are pledges, so showing it would mislead. |
| freizeit-001 Freizeit | "nur im Singular" at this meaning | Keep. "Freizeiten" are organised holiday camps. |
| Gepäck, Unterricht, Aussprache, Wortschatz, Bargeld, Kleingeld | "meist im Singular" or plural rare | Keep all six. |
| Lebensmittel, Öffnungszeiten | Singular exists | Keep plural only. People use them that way. |
| bildung-020 Studium | "nur im Singular" at this meaning | Change, see blocking 1. |

Keep the plural of reisen-017 Ankunft, reisen-037 Aussicht, bildung-004 Ausbildung, and einkaufen-028 Qualität. DWDS says only "meist im Singular", and the plurals are in normal use. bildung-033 Weiterbildung also keeps it: the example is about one course, and courses can be counted.

### Close pairs

| Pair | Recommendation |
|------|----------------|
| ausfallen, absagen | Clear enough. Better with the text above: something is cancelled, or someone cancels it. |
| rechtzeitig, pünktlich | Keep. "Geç olmadan" and "in good time" show the difference. |
| losfahren, verreisen | Keep. Setting off and going on a trip are different in both languages. |
| Unterricht, Fach | Distinct with the new text for Fach. |
| sich interessieren, sich kümmern | Keep. "İlgi duymak" and "ilgilenmek, bakmak" are distinct. |

### Other answers to `M2-10-uncertain-2.md`

| Item | Answer |
|------|--------|
| Fahrgast, Gast, Mitglied | Right without a feminine form. |
| eine Ausbildung abschließen | Good solution. |
| Zeugnis | School report only is right in this deck. |
| Vorstellung | Performance only is right in Freizeit. |
| Volkshochschule | Right. It follows the glossary, and the meaning explains the name. |
| Weiterbildung | Fine. |
| Auszubildende | The description helps. Add "Azubi". |
| Umleitung | "Güzergâh değişikliği" is understandable and right. |
| unternehmen | Good solution. |
| Level | Keep all three (D37). They are at the end of the deck. |

### For the human

Nothing must be decided. How natural the Turkish sounds is my judgement, and the owner has the last word.

### Not verified

- Only DWDS was used, not Duden. The 7 phrases were judged by reading only.
- The B1 level is my judgement. I did not compare with official word lists.
- The 25 cents deposit and the guarantee are from my own knowledge, not looked up.

## Round 2

Verdict: `APPROVE`

Both blocking points are fixed, and all optional suggestions were applied. No new problems.

- **Changed cards:** reisen-008, 025; bildung-014, 017, 019, 020, 022, 030, 038; freizeit-038; einkaufen-011, 034, 035, 036. All were read again in full. Except for bildung-014, 034, and the example of 035, they have the exact text from round 1.
- **bildung-014 Fach:** "okul dersi (matematik gibi), branş" is better than my suggestion. It is natural, and it no longer shares "ders" with bildung-005 Unterricht.
- **einkaufen-034 Garantie, new example:** correct. "Garantie auf" with the accusative is right, a service desk would ask this way, and "garantisi hâlâ devam ediyor mu" is natural Turkish. The three languages agree.
- **einkaufen-035 Pfand, new example:** correct. "Darauf ist Pfand" is what people say, and "Şişeyi atma, depozitosu var" is natural and uses the word from the meaning. The three languages agree.
- **Figures:** the deposit amount and the guarantee period are gone, so the point about them under "Not verified" no longer applies.
- **Nothing else changed:** by script, I compared the ids, order, and all text fields of the 160 cards, and the deck titles, with the text I read in round 1. Only the 14 cards above differ.
- **Clashes:** the script over all 360 cards again finds no repeated word and no shared Turkish or English meaning.
- **Status and validation:** all 360 cards are `draft`. `npm run validate:content` passes.
