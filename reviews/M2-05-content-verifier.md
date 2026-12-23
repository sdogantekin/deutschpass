# M2-05 content verification: pilot deck Behörden

## Round 1

Verdict: `CHANGES_REQUESTED`

All 40 cards of `content/b1/decks/behoerden.json` were read in full. The German is correct on every card, and no card makes a wrong claim about law, fees, or deadlines. Two Turkish texts must change (behoerden-019 and behoerden-020). The rest are optional improvements.

### Checked

- **Validation:** `npm run validate:content` passes ("Content is valid.").
- **By script:** 40 cards, all `draft`: 23 nouns, 11 verbs, 3 adjectives, 1 adverb, 2 phrases. No em or en dashes. The longest German example has 11 words.
- **Dictionary:** the 38 single words were looked up in DWDS on 2026-12-23. Every article, plural, past form, participle, and auxiliary matches. DWDS also confirms "sich erkundigen nach" and "Widerspruch einlegen". The two phrases were judged by reading only.
- **By reading, all 40:** spelling, prepositions, cases, and word order of the German; meaning of both translations against the German; Turkish suffixes, vowel harmony, "siz" and "sen"; British spelling in English.
- **Law, fees, deadlines:** no example gives an amount, a legal deadline, or a rule. behoerden-022 (German and Turkish citizenship together) fits German law since June 2024. This is from my own knowledge, not looked up.
- **Glossary:** Behörde, Widerspruch, and Kindergeld follow it. "Bürgeramt'ta" has the same form as "Einwohnermeldeamt'a" in the question catalog.
- **Originality:** all 40 examples were compared by script with the sentences in the owner's word list (`data/*.csv`). None is copied. Nothing reads like an exam task.
- **Order:** sensible. The basic words (Termin, Antrag, Formular, ausfüllen, Unterlagen, Ausweis) come first, and the rarer ones (beglaubigen, Wohnsitz, Vollmacht) last. `order: 4` fits the topic list in requirements 5.1.

### Blocking

1. **behoerden-019 Bescheinigung, `tr`:** "belge, resmî yazı" is too close to behoerden-005 ("belgeler, evrak"). "Resmî yazı" is also misleading: it means official correspondence, while the example is about a paper from an employer. It comes close to behoerden-028 Bescheid ("karar yazısı") too.
   - Fix: `belge, yazı (bir kurumdan veya işverenden alınan)`
   - Keep 005 and the meaning of 020 as they are. The three are then distinct: papers in general, a paper that someone issues, and proof.
2. **behoerden-020 Nachweis, `exampleTr`:** "Almanca bilginizi gösteren bir belge yanınızda mı?" is not natural. With "bir belge", Turkish asks with "var mı".
   - Fix: `Yanınızda Almanca bilginizi gösteren bir belge var mı?`

### Optional

- **behoerden-040 Vollmacht, `tr`:** swap the order to `yetki belgesi, vekâletname`. The German word also covers a simple signed letter, and the example uses "yetki belgesi".
- **behoerden-008 beantragen, `tr`:** `(bir şey için) başvurmak, talep etmek`. "Başvurmak" alone can also mean turning to a person or an office.
- **behoerden-013 Aufenthaltstitel, `exampleTr`:** `Oturma iznimin süresi sonbaharda doluyor, bu yüzden randevu almam gerekiyor.` "Randevuya ihtiyacım var" is understandable, but follows the German.
- **behoerden-032 Sachbearbeiter, `exampleTr`:** drop "hâlâ": `Dosyama bakan memur hangi belgelerin eksik olduğunu bana sabırla açıkladı.`
- **behoerden-034 sich erkundigen, `exampleTr`:** `Başvurumun ne durumda olduğunu sormak istemiştim.` This is the usual polite form at a counter or on the phone.
- **behoerden-035 Wartenummer, `exampleTr`:** `Lütfen bir sıra numarası alın ve yerinize oturun.` Plain "oturun" sounds a little blunt.
- **behoerden-014 abgeben, `exampleEn`:** `Can I also hand the application in to your colleague?`
- **behoerden-039 Wohnsitz, `exampleEn`:** `Jonas has been resident in Leipzig since last year.` The current sentence is correct but stiff.
- **Glossary:** add Bürgeramt (stays German in Turkish, "citizens' office"), Ausländerbehörde, Aufenthaltstitel, Einbürgerung, Staatsangehörigkeit, Bescheid, and Vollmacht before M2-10, so that the other decks use the same words.

### Answers to the writer's doubts

| Card | Answer |
|------|--------|
| 001, 011 | Keep "Bürgeramt" in Turkish. People in Germany use it, and it is what the sign says. Add it to the glossary. |
| 013 | "Oturma izni" is right for this level. |
| 005, 019, 020 | Not distinct enough yet. See blocking 1. |
| 023 | Both translations are fine. |
| 028 | Fine. Leaving out "Bescheid sagen" is right, because the topic is offices. |
| 032 | Good solution. A single word such as "memur" would be too general. |
| 040 | Agreed, and "yetki belgesi" should also come first in `tr`. |
| 005 | Keep plural only. DWDS says "meist im Plural" for this sense, so the note is slightly strict, but it helps the learner. |
| 021, 022 | Keep the plurals. DWDS lists both. |
| 029 | Fine as a phrase. The example shows it with "sein". |
| 032, feminine form | A rule for all decks, for the human. See below. |
| Level | Agreed that these six are above B1. They are worth keeping in this deck because offices use them, and most of them are in the second half. |

### For the human

1. **Feminine forms:** should cards for people show only the masculine form (Sachbearbeiter), or also the feminine one? Decide before M2-10, because decks such as Arbeit and Gesundheit will have more of these words. A new field would change the data model.
2. **Level:** are six words above B1 in this deck fine? I recommend yes.

### Not verified

- Duden was not used, only DWDS.
- I did not compare the words with official telc or Goethe lists. That the owner's list is the owner's own work rests on their confirmation in `docs/sources.md`.
- How natural the Turkish sounds is my judgement. The owner, a native speaker, has the last word.

## Round 2

Verdict: `APPROVE`

Both blocking points are fixed, and all optional card changes were made as suggested. No new problems.

- **Changed cards:** 008, 013, 014, 019, 020, 032, 034, 035, 039, and 040 were read again in full. The new Turkish and English is correct and still says the same as the German.
- **Unterlagen, Bescheinigung, Nachweis:** the three Turkish meanings are now distinct.
- **Nothing else changed:** I compared the file with the text I read in round 1, card by card, by reading. The deck was never committed, so there is no git diff to prove it.
- **Status and validation:** all 40 cards are `draft`. `npm run validate:content` passes.
- **Glossary, 7 new rows:** they match the deck word for word. The question catalog does not contradict them. "Bescheid" and "Staatsangehörige" appear there only in answers, for example gen-280, where "Steuerbescheid" is "vergi kararı" as the new row says. Bürgeramt, Ausländerbehörde, Aufenthaltstitel, Einbürgerung, and Vollmacht do not appear in the catalog.
- **`M2-05-uncertain.md`:** the shorter version agrees with this report.

Still open for the human, not blocking: feminine forms for people (before M2-10), the six words above B1, and whether the Turkish sounds natural.
