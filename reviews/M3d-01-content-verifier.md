# M3d-01 content verification: second examples, batch 1

## Round 1

Verdict: `CHANGES_REQUESTED` (2 sentences)

Read: all 120 cards in arbeit, alltag, behoerden: German, mark, TR, EN, next to the word, meaning, article, plural, forms, and first example. The 10 cards without the mark on "sich", "mich", "uns" and the new alltag-001, behoerden-022, behoerden-029 were read in their final form.

### Must fix

1. **alltag-029:** "hat unser Sohn fast verschlafen" is wrong in careful German: "fast" with something that did not happen needs "hätte ... verschlafen", which is not the past form the card should show.
   - marked: `Am Montag hat die ganze Familie [verschlafen].`
   - tr: `Pazartesi günü bütün aile uyuyakaldı.`
   - en: `The whole family overslept on Monday.`
2. **arbeit-032:** "Am Computer habe ich leider nur wenige Kenntnisse." is stiff, nobody says it like this. EN ("basic") also says something else than "wenige".
   - marked: `Im Abendkurs möchte ich meine [Kenntnisse] in Excel verbessern.`
   - tr: `Akşam kursunda Excel bilgimi geliştirmek istiyorum.`
   - en: `I want to improve my Excel skills at an evening class.`

### Optional (correct, but stiff or not exact)

3. **behoerden-040:** sounds made up for the plural.
   - marked: `Meine Eltern haben uns beiden [Vollmachten] gegeben.`
   - tr: `Annemle babam ikimize de vekâletname verdi.`
   - en: `My parents gave both of us power of attorney.`
4. **arbeit-028:** the plural is stiff here.
   - marked: `Manche Firmen haben sehr lange [Probezeiten].`
   - tr: `Bazı şirketlerde deneme süreleri çok uzun.`
   - en: `Some companies have very long probation periods.`
5. **arbeit-033:** "die langen Feierabende genießen" sounds written, not spoken.
   - marked: `Im Sommer verbringen wir viele [Feierabende] am See.`
   - tr: `Yazın iş çıkışlarının çoğunu göl kenarında geçiriyoruz.`
   - en: `In summer, we spend many evenings after work at the lake.`
6. **alltag-002:** "heute früh" is "this morning", not "early this morning".
   - tr: `Alışverişi bu sabah hallettim.`
   - en: `I got the shopping done this morning.`
7. **alltag-016:** TR is clumsy.
   - tr: `Bu hafta şimdiden üç buluşmam var.`
8. **arbeit-037, behoerden-009:** in Turkish, "Hanım" goes with a first name. With a German surname, "Bayan" is usual.
   - arbeit-037 tr: `Bayan Weber okulu on yıl boyunca yönetti.`
   - behoerden-009 tr: `Bayan Schmidt'ten randevu aldınız mı?`

### Fine

- The other 111 cards: correct, natural, B1 or below, translations fit, no confusing second meaning. Where the sentence uses another sense (Nachrichten, inzwischen, kündigen), that sense is on the card.
- By script: every noun with a plural shows and marks exactly that plural; every verb with `forms` shows and marks its participle; no dashes; all cards `draft`; apart from `second` nothing in the three decks differs from git HEAD.
- Names are common in Germany (Jonas, Frau Weber, Frau Schmidt).
- `npm run validate:content` passes.

### Not verified

- Copying: no sentence looks like exam or dictionary text to me, but I did not compare with any source.
- No native speaker read the texts. Lint, tests, build, and the card screen were not checked.

## Round 2

Verdict: `APPROVE`

All must-fix and optional texts (9 cards) are in, word for word. Apart from `second`, the three decks still do not differ from git HEAD. `npm run validate:content` passes.
