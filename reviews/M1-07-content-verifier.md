# M1-07 content verification

Verdict: `CHANGES_REQUESTED` (round 1)

One explanation (gen-098) makes a claim that is too broad to be true. The other 29 questions have no factual or translation error that must be fixed. The remaining findings are small. All 30 were read in full, TR and EN against the German, not a sample.

Rights questions were left out, as instructed. Tone and the choice of terms are for the human.

## Checked

- **Data (own script against git HEAD):** 460 questions in the same order. German text, `correctIndex`, `image`, and number are unchanged in all of them. Exactly 30 questions are translated (20 general, 10 state), all `draft`. The other 430 are identical to HEAD. No em or en dashes in the new texts. The reading copy has the same texts as `questions.json`. `npm run validate:content` passes.
- **Translations:** negations (gen-008, gen-065, by-010), numbers, ages, dates, and modal verbs are right. Every answer fits its sentence grammatically in both languages, including the Turkish case endings in gen-013, gen-052, gen-093, gen-220, gen-287, and nw-007.
- **Hints:** where the correct answer is the longest (gen-005, gen-013, gen-254), it is so in the German too. Brackets are even in gen-086 and be-009. One exception to the rule is finding 3.
- **Pictures:** I viewed gen-021, gen-130, be-001, and nw-008. All four descriptions are correct, and none names the answer.
  - gen-130: acceptable. It counts the crosses, which is exactly what the picture shows, and does not say which ballot is valid.
  - nw-008: acceptable. It gives only position and coast, which the map shows too, and names no state.

## What the facts were checked against

| ID | Claim | Source |
|---|---|---|
| gen-001, 008, 052 | Articles 1, 3, 5, and 20 | Grundgesetz |
| gen-005 | Free elections, voting not a duty | Art. 38 GG, § 1 BWahlG. No text there makes voting compulsory |
| gen-065 | Chancellor elected, ministers proposed and appointed | Art. 63 and 64 GG |
| gen-073 | CDU/CSU and AfD the two largest groups | Federal Returning Officer, 2025: CDU 164, CSU 44, AfD 152, SPD 120. German Wikipedia for later changes: AfD lost two members, still far ahead of the SPD |
| gen-075 | Term ends in March 2027 | Five years, Art. 54 GG. German Wikipedia: 18 March 2027 |
| gen-086 | Members of the Bundesversammlung | Art. 54 GG |
| gen-093 | Second vote decides the seats | §§ 1, 4, and 6 BWahlG |
| gen-130 | Two votes, two crosses in a column are invalid | §§ 1 and 39 BWahlG (the voter's will is not clear) |
| gen-178 | Blockade | German Wikipedia: 24 June 1948 to 12 May 1949 |
| gen-204 | 3 October 1990, holiday, the five states | Art. 1 and 2 Einigungsvertrag |
| gen-220 | Liberation of Auschwitz by Soviet soldiers, 27 January 1945 | German Wikipedia |
| gen-254 | One year of living apart, exceptions possible | §§ 1565 to 1567 BGB |
| gen-256 | Rules differ, a notification can be enough | § 2 GastG, § 2 of the Brandenburg law (BbgGastG): notification four weeks before opening |
| gen-263 | Age 14, juvenile criminal law | § 19 StGB, §§ 1, 3, and 105 JGG |
| gen-287 | Notice period | § 622 BGB |
| by-004 | 18 in Bavaria, 16 in some states | Art. 1 GLKrWG (gesetze-bayern.de), wahlrecht.de |
| by-010 | Foreign policy is a federal task | Art. 32 and 73 GG. The same question exists in the other states' lists |
| be-004 | 16 for the district assembly | berlin.de (information for EU citizens from 16), German Wikipedia |
| hb-004 | 16 for the Bürgerschaft | wahlrecht.de, German Wikipedia |
| be-004, hb-004 | 18 for the Bundestag | Art. 38 GG, § 12 BWahlG |

## Findings

### Must be fixed

1. `important`, gen-098, explanation (TR and EN): "do not need anyone's permission to change groups" is too broad. No permission is needed to leave a group, and neither the President nor the government is asked, but the new group decides whether it takes the member. Art. 38 GG only covers the freedom of conscience.
   - TR: "Milletvekilleri vicdanlarına göre karar verir. Grup değiştirmek için federal cumhurbaşkanının onayı gerekmez."
   - EN: "Members of parliament follow their conscience. They do not need the Federal President's consent to change groups."

### Should be fixed

2. `minor`, be-004 and hb-004, explanations: "you can vote from the age of 16" is not true for many readers. Our users are often not German citizens yet, and the Bürgerschaft election needs German citizenship, the district assembly German or EU citizenship. Use an impersonal form, as by-004 almost does: TR "16 yaşından itibaren oy kullanılabilir", EN "the voting age is 16". gen-093 and gen-130 ("you have two votes") are fine as general descriptions of the ballot.
3. `minor`, gen-220, answer 2: "(Grundgesetz)" is added in TR and EN, but the German answer has no brackets. This breaks the glossary rule for answers. Remove it: "Anayasa'nın kabul edilmesini", "the adoption of the constitution".
4. `minor`, nw-007, explanation TR: "Federal Almanya" is also used for today's Germany, so the sentence is unclear. The English says "West Germany". Use "Batı Almanya'nın başkentiydi".

### Suggestions

5. gen-204, explanation: it gives the date and the states, but not the point of the question. Add that the states joined and nobody was occupied: TR "Doğudaki eyaletler Federal Cumhuriyet'e katıldı, işgal olmadı." EN "The eastern states joined the Federal Republic. There was no occupation."
6. gen-287, explanation: the contract does not always give the period. Add that otherwise the law applies (§ 622 BGB): TR "Sözleşmende yazmıyorsa yasal süre geçerlidir." EN "If it says nothing, the legal period applies."
7. gen-005, answer 3 TR: "zarar göremez" can be read as "cannot be harmed". Closer to the German: "seçim yüzünden dezavantajlı duruma düşürülemez".
8. gen-065, EN: "scrutinise" is the usual word for "kontrollieren" by a parliament. "Monitor" is understandable.

## Glossary

| Term | Assessment | Recommendation |
|---|---|---|
| Schöffe: fahri yargıç | Misleading. "Fahri" sounds like an honorary title, but a Schöffe decides on guilt and punishment together with the judges (gen-140) | "meslekten olmayan yargıç", which is also what "lay judge" means. Change before M1-08 |
| Bundesversammlung: Federal Kurul | Not wrong, but vague: "kurul" is any board or committee | Alternative: "Federal Kongre", used by the Turkish Wikipedia article on the federal president and closer to "Convention". Always with the German name. Never "Seçim Kurulu", because it gives away gen-086 |
| Betriebsrat: işyeri işçi temsilciliği | Understandable, but the glossary uses "çalışan" for Arbeitnehmer, and a Betriebsrat also represents office staff | "işyeri çalışan temsilciliği". Keep "(Betriebsrat)" in the text, since a Turkish "işyeri temsilcisi" is usually a union representative |
| Ordnungsamt: kamu düzeni dairesi | Literal and unusual, but clear | Keep. "Zabıta" is closer in function, but in Turkey it always belongs to the municipality, so it would give away gen-056 |
| Landkreis: ilçe | Closest Turkish unit, but the same word as Bezirk. A Landkreis contains several municipalities, a Berlin Bezirk is part of a city | Keep, always with the German word. Say so in the note |
| Oberbürgermeister: büyükşehir belediye başkanı | Fits large cities. Some smaller towns have an Oberbürgermeister too | Keep, and add that to the note |

Other points in the glossary, all `suggestion`:

- **Endings rule:** "The ending follows the German pronunciation" does not fit Hamburg'da, Brandenburg'da, Baden-Württemberg'de, and Dortmund'dur, where the final sound is voiceless in German. The forms are the usual ones, so correct the rule, not the forms: final b, d, and g count as written.
- **Missing terms that M1-08 and M1-09 need:** Erster Bürgermeister (hh-009), Landesbeauftragter für politische Bildung (sh-006), Landrat and Bezirksamt (gen-069).
- The other terms are right and are used the same way in the pilot.

## Not verified

- **gen-098:** I could not open the rules of procedure of the Bundestag. That a group decides on new members is my own knowledge, not a checked source. The suggested text avoids the point.
- **bundestag.de:** the page on the seats did not show the numbers without a browser, so the current group sizes rest on Wikipedia.
- **State law in Berlin and Bremen:** I did not reach the law texts. The ages rest on berlin.de, wahlrecht.de, and Wikipedia, and match the official answers.
- **Secondary source only:** the exact end date in gen-075, and the history in gen-178 and gen-220.
- **From general knowledge, without a source:** the coats of arms of the other states in be-001, the districts' states in nw-002, Bonn as former capital and the size of Cologne in nw-007, and the work of the Landeszentrale in nw-006. I see no error in them.
- **Turkish terms:** how common a term is among Turkish speakers in Germany is a judgement for the human. I could check only "Federal Kongre" against a page.
- **Scripts and tests:** part of the code review.

## Round 2

Verdict: `APPROVE`

All eight findings and the glossary points are closed. One new small wording point is below. It does not block.

### Checked

- **Changes only where expected:** I compared the reading copy of round 1 with the new one. Only gen-005, 065, 093, 098, 130, 204, 220, 287, by-004, be-004, hb-004, and nw-007 changed, each as described. No other question changed.
- **Data (own script against git HEAD):** German text, `correctIndex`, and image unchanged in all 460. 30 questions translated, all `draft`, and the other 430 identical to HEAD. No em or en dashes in the translations. Every text in `reviews/M1-07-pilot.md` is the same as in `questions.json`. `npm run validate:content` passes.
- **New explanations, all true and in support of the marked answer:**
  - gen-093: second vote for a party, decides the seats (§§ 1 and 4 BWahlG).
  - gen-098: no consent of the Federal President. The claim that was too broad is gone.
  - gen-130: two votes per voter, more than one cross in a column makes that vote invalid (§§ 1 and 39 BWahlG).
  - gen-204: the states joined on 3 October 1990 (Art. 1 Einigungsvertrag). See the point below.
  - gen-287: the legal period applies if the contract gives none (§ 622 BGB).
  - gen-005, by-004, be-004, hb-004: the impersonal form keeps the meaning, and the ages are unchanged.
- **Glossary:** the new terms (Erster Bürgermeister, Landrat, Bezirksamt, Landesbeauftragter, Schöffe, Betriebsrat) and the two new rules are correct. It agrees with D26, and the pilot follows it.

### Open, not blocking

1. `minor`, gen-204, explanation: my own suggestion led to this. "There was no occupation. That is why 3 October is celebrated" now sounds as if the holiday celebrates the missing occupation. The facts are right. Change the order, now or with M1-08:
   - TR: "İşgal olmadı: doğudaki eyaletler 3 Ekim 1990'da Federal Cumhuriyet'e katıldı. Bu yüzden 3 Ekim, …"
   - EN: "There was no occupation: the eastern states joined the Federal Republic on 3 October 1990. That is why 3 October …"
2. Known, planned for M1-08: gen-013 EN "monitor" becomes "scrutinise".

The points under "Not verified" in round 1 still apply, except gen-098, where the unverified claim was removed.
