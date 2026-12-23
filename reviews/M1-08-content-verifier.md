# M1-08 content verification

## Batch 1, round 1

Verdict: `CHANGES_REQUESTED`

There is no wrong official answer and no false explanation. Two items must be fixed: the question gen-019 gives away its answer, and one word in gen-049 is wrong in Turkish. The rest is small.

Rights questions were left out, as instructed.

### Checked

- **Translations:** all 45 new questions were read in full, TR and EN against the German, not a sample. This includes every question with a negation, a number, or a limiting word, and every item in `reviews/M1-08-uncertain.md`. Meaning, negations, numbers, and limiting words are right. All four answers complete their sentence in both languages.
- **Data (own script against git HEAD):** 460 questions in the same order. German text, `correctIndex`, `image`, scope, state, and number are unchanged in all of them. 47 questions changed: the 45 new ones, gen-013, and gen-204. 75 are `draft`, 385 `none`, none `reviewed`. No em or en dashes in the changed texts, the glossary, or the list of uncertain items. `npm run validate:content` passes.
- **Pilot items:** gen-013 changed only "monitor" to "scrutinise" (EN explanation). gen-204 changed only the order of the explanation, TR and EN. Both are as agreed and correct.
- **Citizen rights:** gen-028 uses the impersonal form. "You can" in gen-014 is fine, because Art. 5 GG applies to everyone. No new explanation tells the reader that they can vote.
- **Redone:** the checks at Destatis, gesetze-bayern.de, and German Wikipedia, and the comparison with HEAD, were run a second time from a separate folder, because a helper script had been touched from outside. The results were the same.

### Findings

#### Must be fixed

1. `important`, **gen-019**, question TR and EN: the question asks what the German word means, and the translated term answers it. "Yerleşme" (settling) points straight at "yaşayacağı yeri". This differs from gen-052 and gen-254, where the German word itself contains the hint (Volk, Trennung). "Freizügigkeit" does not, and answer 4 even plays on its other sense. Use only the German word in the question and move the translation to the explanation.
   - Question TR: `Almanya'da "Freizügigkeit" hakkından ne anlaşılır?`
   - Question EN: `What is meant by the right of "Freizügigkeit" in Germany?`
   - Explanation TR: `Freizügigkeit "yerleşme ve dolaşım özgürlüğü" demektir. Anayasa'nın 11. maddesi bu hakkı Almanlar için güvence altına alır. Yabancılar için oturum kuralları farklı olabilir. Kelimeyi ziehen fiiliyle hatırla: umziehen "taşınmak" demektir.`
   - Explanation EN: `Freizügigkeit means "freedom of movement". Article 11 of the constitution guarantees this right to Germans. For foreigners, the residence rules can be different. To remember the word, think of the verb ziehen: umziehen means "to move house".`
   - Add to the note for Freizügigkeit in the glossary: "In gen-019 only the German word in the question, because the translation gives away the answer".
2. `minor`, **gen-049**, explanation TR: "ders planları" are a teacher's lesson plans. The English "curricula" is right.
   - TR: `Okullar eyaletlerin (Bundesländer) sorumluluğundadır. Bu yüzden okul türleri, müfredat ve tatil tarihleri eyaletten eyalete değişebilir.`

#### Should be fixed

3. `minor`, **gen-011**, explanation TR: "Grundgesetz'dir" breaks the rule in our glossary. The word ends in the sound "ts", like "Rheinland-Pfalz'ta". Write `Adı Grundgesetz'tir, kısaltması GG'dir.` ("GG'dir" is right.)
4. `minor`, **gen-045**, question TR: the spelling is "dâhil". The other texts use the circumflex too (merkezî, millî, resmî). Write `Bakım sigortası (Pflegeversicherung) hangi sigortaya dâhildir?`
5. `minor`, **gen-048**, explanation TR and EN: the two bodies appear only in German. D26 and the glossary ask for the translation with the German name in brackets, and it also links the explanation to the answer.
   - TR: `Vatandaş toplantısı (Bürgerversammlung), bir belediyede yerel konuların konuşulduğu toplantıdır. Onu Federal Kurul (Bundesversammlung) ile karıştırma: Federal Kurul, federal cumhurbaşkanını seçer ve Anayasa'da yer alır.`
   - EN: `A citizens' meeting (Bürgerversammlung) is held in a municipality to discuss local matters. Do not mix it up with the Federal Convention (Bundesversammlung), which elects the Federal President and is in the constitution.`

#### Suggestions

6. **gen-016**, answers TR: correct, but stiff. More natural, in the same order: `tek tek kişiler hakkında yanlış iddialar herkese açık şekilde yayıldığında`, `Federal Hükümet hakkında görüş açıklandığında`, `dinler hakkında tartışıldığında`, `devlet eleştirildiğinde`.
7. **gen-032**, explanation: it names the executive, but answer 2 is "the government". Link the two. TR: `Devlet gücü üçe ayrılır: yasama, yürütme (hükümet buraya girer) ve yargı.` EN: `State power is divided into three branches: legislature, executive (which includes the government), and judiciary.`
8. **gen-037**, explanation TR: "Almanca bu kelimeyi … kullanır" is a literal construction. Better: `Premierminister de "başbakan" demektir, ama Almancada bu kelime Büyük Britanya gibi başka ülkeler için kullanılır.`
9. **gen-038**, explanation: Staatenverbund is the hardest wrong answer and is not explained. Add at the end, TR: `Staatenverbund ise Avrupa Birliği için kullanılan bir terimdir.` EN: `Staatenverbund is a term used for the European Union.`
10. **gen-046**, explanation TR: "devlet bunları vergilerle öder" lacks a fitting object. Better: `Yollar ve okullar herkes içindir, devlet bunların masrafını vergilerle karşılar.`
11. **gen-047**, answer 4 EN: "promotes athletes" sounds like advertising. Better: `It gives support to athletes.`

### Answers to the questions in the brief

- **gen-037, "(başbakan)" twice:** no objection. Two equal brackets do not point to either answer. The learner has to know the German title, which is what the question tests.
- **gen-038, wording:** acceptable. The three wrong answers are clearly different from each other and from "federal devlet". German Wikipedia says that Staatenverbund has no equivalent in other languages, so any translation is an approximation.
- **Length and detail:** where the correct answer is clearly the longest (for example gen-003, 007, 016, 018, 028, 041, 047), it is so in the German too. Smaller differences, such as gen-033 EN and gen-035, come from the language and add no detail. Brackets are even in gen-006, 011, 037, and 040.
- **gen-025:** "Elsass-Lothringen" in the Turkish answer is right, for the reason given in the list.
- **gen-004, 007, 040:** the choices in the list are good.
- **19 new glossary terms:** I read them as correct, and they are used the same way in the batch. No term needs to change. This is a language judgement, not checked against a dictionary.

### What the facts were checked against

Laws from www.gesetze-im-internet.de unless another source is named.

| ID | Claim | Source |
|---|---|---|
| gen-002 | Parents decide on religious education, own choice of religion from 14 | Art. 7 (2) GG, § 5 KErzG |
| gen-002 | In Bavaria, pupils can opt out themselves only from 18 | Confirmed: Art. 137 of the Bavarian constitution, Art. 46 (4) BayEUG (gesetze-bayern.de). Saarland: German Wikipedia only. The explanation speaks of the choice of religion, not of opting out, so it is true everywhere. No change needed |
| gen-003 | The state is bound by law | Art. 20 (3) GG |
| gen-004, 016, 030 | Freedom of expression and the press, personal honour as a limit, no censorship | Art. 5 GG |
| gen-006 | Proclaimed on 23 May 1949 | Opening text of the GG |
| gen-007 | Freedom of faith and conscience, free choice of occupation | Art. 4 and 12 GG |
| gen-009 | Right to asylum, the other three apply to everyone | Art. 16a, 1, 5, and 6 GG |
| gen-010 | Death penalty abolished, no physical or mental abuse of detained persons, fines | Art. 102, 1, and 104 GG, § 40 StGB |
| gen-012 | The essence of a basic right may never be touched | Art. 19 (2) GG, almost word for word. It supports the marked answer. Leaving out the debate about changing Art. 5 (Art. 79 GG) is right for a short explanation |
| gen-014 | Insults and symbols of banned organisations can be punished | §§ 185, 86, and 86a StGB. "Can be" is right, because § 86 (4) has exceptions. Hamas and Islamic State: German Wikipedia, which reports a ban for both |
| gen-015 | Forced labour only for people imprisoned by a court | Art. 12 (3) GG |
| gen-016 | False claims about a person can be a crime | §§ 186 and 187 StGB |
| gen-017, 018 | Equality, human dignity, right to life | Art. 3, 1, and 2 GG |
| gen-019 | Guaranteed to Germans | Art. 11 GG |
| gen-020, 043 | Unconstitutional parties, only the Constitutional Court bans them | Art. 21 (2) and (4) GG, § 46 BVerfGG |
| gen-023 | More than nine in ten are employees | Destatis, 2025, people working in Germany: 42.214 of 45.878 million, 92 percent |
| gen-026, 038 | Quoted words | Art. 20 (1) GG |
| gen-028 | General, direct, and secret election, age 18, German citizenship | Art. 38 GG, § 12 BWahlG |
| gen-033 | No state church, communities manage their own affairs | Art. 140 GG with Art. 137 WRV |
| gen-035 | Contributions of employees and employers | § 20 SGB IV. The law also names state subsidies. The explanation does not say that contributions are the only source, so it is true |
| gen-037 | Title in the states, other titles in the three city states | German Wikipedia |
| gen-039 | Foreign policy, defence, and currency are federal | Art. 32, 73, 87a, and 88 GG |
| gen-040 | Third verse, line from the GDR anthem | German Wikipedia |
| gen-042 | The Bundestag passes federal laws | Art. 77 (1) GG, same words |
| gen-044, 048 | The Bundesversammlung elects the Federal President | Art. 54 GG |
| gen-045 | Five branches of social insurance | §§ 1 and 20 SGB IV |

### Not verified

- **gen-002:** the law text of Saarland.
- **gen-014:** the official notices of the two bans. I rely on Wikipedia.
- **From general knowledge, without a source, no error seen:** the state coats of arms (gen-029), Alsace-Lorraine in France today (gen-025), the state's neutrality towards religions (gen-033), differences between schools (gen-049), and the planned economy of the GDR (gen-050).
- **Tone:** how natural a Turkish term sounds to Turkish speakers in Germany is for the human to judge.

## Batch 1, round 2

Verdict: `APPROVE`

- **Findings:** all 11 points of round 1 are applied as proposed (gen-011, 016, 019, 032, 037, 038, 045 to 049), and the texts are correct.
- **Extra changes:** gen-031 and the pilot item gen-086 now give the translation with the German name. The meaning is the same, and both are correct.
- **Nothing else changed:** against the state of round 1, only these 13 items differ. Against HEAD, German text, `correctIndex`, and image are unchanged in all 460. 75 are `draft`, none `reviewed`. `npm run validate:content` passes.
- **New glossary rule:** right, and gen-019 follows it. Batch 2 shows that it should also cover "What is it called" questions, see gen-062 below.

Open, not blocking:

1. `reviews/M1-08-uncertain.md`: two notes are out of date. gen-002: the rule for Bavaria is now confirmed in state law, only Saarland rests on Wikipedia. gen-014: German Wikipedia reports a ban for both organisations.
2. `.sources/translations/m1-08-batch-1.json` still has the old texts. If the merge script is run on it again, it could overwrite the corrections. I did not check how the script handles this.

## Batch 2, round 1

Verdict: `CHANGES_REQUESTED`

gen-051 to gen-100 without the pilot items, 43 questions, read from `.sources/translations/m1-08-batch-2.json`. No wrong official answer and no false explanation. One question gives away its answer (gen-062) and must be fixed.

### Checked

- All 43 questions were read in full, TR and EN against the German in `questions.json`. The answers are in the same order as the German. Negations (gen-051, 054, 063, 100), numbers (gen-059, 064, 094, 096), and limiting words (gen-053, 068, 099) are right. All answers complete their sentence.
- No em or en dashes. All 43 were still `none` in `questions.json`, so no translated item is overwritten. The two questions with a picture have an `imageAlt`, the others have none. The status `draft` can only be checked after the merge.

### Findings

#### Must be fixed

1. `important`, **gen-062**, answers TR and EN: the bracket of the correct answer repeats the words of the question ("eyaletinin parlamentosu" and "eyalet parlamentosu seçimi", "a German state" and "state election"). No other answer does. The German question says "Parlament" and "Bundesland", not "Landtag". Leave out the brackets in all four answers and move the meanings to the explanation.
   - Question TR: `Bir Alman eyaletinin parlamentosu seçildiğinde bu seçime ne ad verilir?` ("seçilirken" means "while it is being elected")
   - Answers TR and EN: `Kommunalwahl`, `Landtagswahl`, `Europawahl`, `Bundestagswahl`
   - Explanation TR: `Eyalet parlamentosunun adı çoğu eyalette Landtag'dır, bu yüzden seçimine Landtagswahl denir. Wahl "seçim" demektir. Kommunalwahl yerel seçim, Europawahl Avrupa Parlamentosu seçimi, Bundestagswahl ise Federal Meclis seçimidir.`
   - Explanation EN: `In most states, the state parliament is called the Landtag, so its election is the Landtagswahl. Wahl means "election". A Kommunalwahl is a local election, a Europawahl is a European election, and a Bundestagswahl is a Bundestag election.`
   - Glossary, add to the rule for "What is it called" questions: "If the meaning in brackets repeats words of the question only for the correct answer, all four answers have no brackets, and the meanings move to the explanation (gen-062, gen-089)."

#### Should be fixed

2. `minor`, **gen-089**, answers: the same effect, but weaker. In English only the correct bracket has the word "parliamentary", and "meclis grubu" is the everyday Turkish term for what the question describes. Use the four German names without brackets.
   - Explanation TR: `Aynı partinin milletvekilleri parlamentoda bir meclis grubu (Fraktion) oluşturur ve birlikte çalışır. Muhalefet (Opposition) ise iktidar partilerinden olmayan bütün milletvekillerini kapsar. Verband "birlik", Ältestenrat "yaşlılar kurulu" demektir.`
   - Explanation EN: `Members of parliament from the same party form a parliamentary group (Fraktion) and work together. The opposition (Opposition) includes all members who do not belong to the governing parties. Verband means "association" and Ältestenrat means "council of elders".`
3. `minor`, **gen-088**, explanation TR: "hükümette yer almayan milletvekilleri" also covers members of the governing parties who are not ministers. The English is right. Write `Muhalefet, iktidar partilerinden olmayan milletvekillerinden oluşur.` The new text for gen-089 already has this correction.
4. `minor`, **gen-051**, answer 3 TR: "özel bir polis gücü" is easily read as "a special police unit". Write `insanların devlete ait olmayan özel bir polis gücü tarafından sebepsiz yere tutuklanması`.
5. `minor`, **gen-067 and gen-069**, explanations: "federal devlet" is our term for Bundesstaat, here it stands for Bund. In gen-067 EN, "federal government" is easily confused with the Bundesregierung.
   - gen-067 TR: `Savunma ve dış politika federal düzeyde belirlenir.`
   - gen-067 EN: `Defence and foreign policy are decided at federal level.`
   - gen-069 TR: `Üç kademe şunlardır: federal düzey (Bund), eyaletler (Länder) ve belediyeler (Gemeinden).` The English is right.
6. `minor`, **gen-066**, explanation: leave out the order of the two cities. German Wikipedia puts Berlin first, but with undated numbers that differ from article to article (over 10,000 and about 11,000), against 9,148 for Munich in 2024. I found no current official figure. The answer does not need the order.
   - TR: `Bugün en çok üyesi olan cemaatler Berlin ve München'dedir. Worms ve Speyer ise Orta Çağ'daki önemli Yahudi cemaatleriyle bilinir.`
   - EN: `Today, the communities with the most members are in Berlin and Munich. Worms and Speyer are known for their important Jewish communities in the Middle Ages.`

#### Suggestions

7. **gen-091**, answers 1 to 3 TR: "bununla" is stiff. Use "bu yüzden": `bu yüzden Federal Meclisteki çoğunluk değişirse zorlaşır.`, `bu yüzden Federal Konseye yeni partiler girerse kolaylaşır.`, `bu yüzden Federal Konseydeki çoğunluk değişirse zorlaşır.`
8. **gen-076 and gen-092**, explanations EN: "runs for election" is American, and the glossary asks for British English. gen-076: `The CDU contests elections in every state except Bavaria, where its sister party, the CSU, does.` gen-092: `The CSU only contests elections in Bavaria.`
9. **gen-056**, explanation EN: "to the state" can be read as the state in general. Better: `the tax office (Finanzamt) to the federal state (Land)`.
10. **gen-096**, explanation TR: "toplum içinde" can also mean "in company". Better: `Bunu herkesin önünde veya bir toplantıda inkâr etmek …` EN: `denying this in public or at a meeting …`

### Answers to the points in the brief

- **gen-080:** right to leave "Grundgesetz" without a translation. "Anayasa" in the question would point to "Federal Anayasa Mahkemesi", while the German question does not contain "Verfassung". The learner knows the word from gen-006 and gen-011, and the explanation starts with its meaning. Add an exception to the glossary note for Grundgesetz.
- **gen-062:** see finding 1.
- **gen-071:** do not mention it in the explanation. Both palaces are only in wrong answers, and neither is the place where the Chancellor works. Do add a line to the list in `docs/sources.md` of answers that can go out of date: "gen-071: the guest house in Meseberg ends on 31 January 2027, and Bellevue is being renovated from summer 2026 to about 2034. The correct answer stays, but BAMF may change the wrong ones."
- **gen-066:** no hint in the explanation if the order is left out. Add it to the same list in `docs/sources.md`.
- **gen-057:** "by tradition" fits. Art. 40 GG only says that the Bundestag elects its President. No law I read gives the office to the largest group.
- **gen-096:** precise enough for a learner. § 130 (3) StGB says "in public or at a meeting" and in a way that can disturb the public peace. The second condition can be left out. Finding 10 adds the meeting.
- **gen-054 and gen-060, "direktif":** good. It sounds similar to the other words only in German, but it is clearly not a branch of state power in any language.
- **gen-059 and gen-066, "Yahudi cemaati":** right, it is the usual Turkish term. Our note against "cemaat" is about the general word Religionsgemeinschaft. Say so in the glossary.
- **`imageAlt`:** I viewed both pictures. All details are right, and neither text names the building or a person. The glass dome in gen-055 and the folder in gen-070 are what the picture shows, so they are fair.

### Planned glossary terms

All correct. Notes to add:

| Term | Note |
|---|---|
| Bund | "federal düzey" in lists of levels. Never "federal devlet", which is Bundesstaat |
| jüdische Gemeinde | "cemaat" is right here, unlike for Religionsgemeinschaft |
| Schulpflicht | "okula gitme zorunluluğu" is closer to the German than "zorunlu eğitim" |
| Sozialhilfe | gen-096 uses "sosyal yardımlar" for soziale Leistungen in general. The German name in brackets keeps them apart where needed |
| Europawahl, Landtagswahl | No brackets in gen-062 |
| Volkskammer | Always with "(Volkskammer)", because "Halk Meclisi" is close to "Federal Meclis" |

Bundeskanzleramt, Schulwesen, Gemeindeverwaltung, gesetzliche Sozialversicherung, Wohngeld, Lebensversicherung, Rentenversicherung, Arbeitslosenversicherung, and Direktive need no note.

### What the facts were checked against

Laws from www.gesetze-im-internet.de unless another source is named.

| ID | Claim | Source |
|---|---|---|
| gen-051 | Law and judge needed to take away freedom | Art. 104 GG |
| gen-053, 061 | State bound by law, quoted sentence | Art. 20 GG |
| gen-055 | Seat of the Bundestag since 1999 | German Wikipedia |
| gen-056 | Tax offices belong to the states | Art. 108 GG (state tax authorities) |
| gen-058 | Ministers proposed by the Chancellor, appointed by the President | Art. 64 GG |
| gen-059 | Document of 321 on Jews in Cologne, celebrations in 2021 | German Wikipedia |
| gen-068 | State supervision, right to private schools | Art. 7 GG |
| gen-070, 081, 083 | Proposal, election, majority, and appointment of the Chancellor | Art. 63 GG |
| gen-071 | Meseberg and Bellevue | German Wikipedia, citing a government announcement and a press release of the President |
| gen-072 | Friedrich Merz, since 6 May 2025 and still in office | German Wikipedia |
| gen-080 | Interprets the constitution, seat in Karlsruhe | Art. 94 GG, § 1 BVerfGG |
| gen-082 | Members of the government, general direction of policy | Art. 62 and 65 GG |
| gen-085, 090 | Members and votes of the Bundesrat, part in law-making | Art. 50 and 51 GG |
| gen-094 | Voting age 18, German citizenship | Art. 38 GG, § 12 BWahlG |
| gen-096 | Up to five years or a fine | § 130 (3) StGB |
| gen-099 | Contributions shared, accident insurance paid by the employer | § 168 SGB VI (pension, half each), § 150 SGB VII |
| gen-100 | Five branches | § 1 SGB IV |

### Not verified

- **gen-057:** a source for the tradition. The rules of procedure of the Bundestag were not at the address I tried.
- **gen-066:** the current number of members in Berlin.
- **gen-099:** equal shares in health, long-term care, and unemployment insurance. I checked only pension and accident insurance.
- **From general knowledge, no error seen:** the CDU and CSU as sister parties (gen-076, 092), the voting age of 16 in some states (gen-094, checked for Berlin and Bremen in M1-07), Worms and Speyer in the Middle Ages (gen-066), the work of the Ordnungsamt (gen-056), the Volkskammer (gen-074), and who receives the benefits in gen-097.
- **Tone:** how natural the Turkish sounds is for the human to judge.

## Batch 2, round 2

Verdict: `APPROVE`

- **Findings:** all 10 points of round 1 are applied, and the texts are correct (gen-051, 056, 062, 066, 067, 069, 076, 088, 089, 091, 092, 096).
- **gen-056 EN:** "to one of the states (Länder)" is better than my proposal, because "federal state" is our term for Bundesstaat.
- **by-010:** the new first sentence is correct in TR and EN (Art. 32 and 73 GG) and now matches gen-067.
- **Nothing else changed:** I had not saved my own copy of the batch in round 1. I compared with the producer's merged test copy, written just before my review. Only these 12 items and by-010 differ from it.
- **Data (own script):** the merged texts are the same as in `.sources/translations/m1-08-batch-2.json`. Against HEAD, only the 43 questions of the batch and by-010 changed. German text, `correctIndex`, and image are unchanged in all 460. 118 are `draft`, 342 `none`, none `reviewed`. No em or en dashes in the batch. `npm run validate:content` passes.
- **Documents:** the new terms, notes, and rules in `docs/glossary.md` are right. The two entries in `docs/sources.md` match what I read. The section for batch 2 in `reviews/M1-08-uncertain.md` is correct.

Open, not blocking:

1. `reviews/M1-08-uncertain.md`: the notes on gen-002 and gen-014 were removed instead of updated. Two small points are still unverified and now stand only in this report: the law text of Saarland (gen-002) and the official notices of the two bans (gen-014).
2. `.sources/translations/m1-08-batch-1.json` still has the old texts of 13 questions. Do not merge it again without updating it.

The points under "Not verified" in round 1 still apply, except the order of Berlin and Munich in gen-066, which was removed.

## Batch 3, round 1

Verdict: `CHANGES_REQUESTED`

gen-101 to gen-150 without the pilot item gen-130, 49 questions, read from `.sources/translations/m1-08-batch-3.json`. No wrong official answer, no false explanation of the marked answer, and no question that gives away its answer. The changes are small.

### Checked

- All 49 questions were read in full, TR and EN against the German in `questions.json`. The answers are in the same order as the German. Negations (gen-104, 119), numbers (gen-107 to 110, 117, 118), and modal verbs (gen-104, 108, 115, 116, 118, 133) are right. All answers complete their sentence.
- Own script: 49 items in the right order, four different answers each, full stops used the same way within each question, no em or en dashes, all 49 still `none` in `questions.json`. The German questions have no pictures, so no `imageAlt` is needed. `npm run validate:content` passes, but it does not cover this file. The status `draft` can only be checked after the merge.

### Findings

#### Should be fixed

1. `minor`, **gen-143 and gen-145**, EN: use "judge (Richter)", as gen-144, 142, and 147 do. With only "Richter", an English reader cannot understand the question.
   - gen-143 question: `A judge (Richter) in Germany belongs to the …`
   - gen-143 explanation: `Judges work at the courts, and the courts are the judiciary (Judikative). Operative is not a branch of state power, it only sounds similar.`
   - gen-145 question: `In Germany, state authority is divided. Which branch does a judge (Richter) work for? For the …`
   - gen-145 explanation: `Judges work at the courts, so they are part of the judiciary (Judikative). The press is important, but it is not a branch of state power.`
2. `minor`, **gen-114**, answer 1 TR: "ödev" is also "homework" in everyday Turkish, and gen-095 and gen-287 already use "yükümlülük" for Pflicht. Write `bir yükümlülüktür.`
3. `minor`, **gen-118**, question TR: "Yaklaşık 40 Yahudi …" first reads as "about 40 Jews". Write `Sayıları yaklaşık 40 olan Yahudi Makkabi spor kulüplerine kimler üye olabilir?`
4. `minor`, **gen-119**, explanation: too absolute. With a voting certificate (Wahlschein), people can vote at any polling station in their constituency or by post (§ 14 (3) BWahlG).
   - TR, last sentence: `Nerede oy kullanılacağı da normalde serbestçe seçilmez, bu yer seçim bildiriminde yazar.`
   - EN, last sentence: `Voters normally cannot choose their polling station freely either: it is stated in the election notification.`
5. `minor`, **gen-150**, explanation: the answer says "gönüllü" and "volunteer", the explanation says "meslekten olmayan" and "lay". Nothing links the two.
   - TR: `Schöffe "meslekten olmayan yargıç" demektir. Bu görev bir meslek değil, Ehrenamt'tır. Hukuk okumuş olmak gerekmez, ama Alman vatandaşlığı gerekir. Gericht "mahkeme" demektir.`
   - EN: `Schöffe means "lay judge". The role is not a profession, but a voluntary office (Ehrenamt). A law degree is not needed, but German citizenship is. Gericht means "court".`
6. `minor`, **gen-134**, question TR: "işe gittiğiniz otobüs hattı" is not natural. Write `Her zaman işe giderken kullandığınız otobüs hattı kaldırılmak isteniyor. Bu hattın korunması için ne yapabilirsiniz?`

#### Suggestions

7. **gen-120**, answer 4: "genel erkek seçim sistemi" and "universal male voting system" are literal. TR: `yalnızca erkeklerin oy kullandığı genel seçim sistemidir.` EN: `system of universal male suffrage.`
8. **gen-111**, explanation TR: "açıkça" means "clearly" rather than "publicly". Use the words of the answer: `İsrail'in yok edilmesi için herkesin önünde çağrı yapmak ise yasaktır.`
9. **gen-142**, EN: a "verdict" is mainly the decision of a jury. Answer 2: `works at a court and gives judgments.` Explanation: `Urteile sprechen means "to give judgments".`
10. **gen-106**, explanation: it explains only the first wrong answer. Add at the end, TR: `Sandık görevlileri ise seçimden sonra oyları sayar.` EN: `The volunteers count the votes after the election.`

### Answers to the points in the brief

- **Only German in the question:** right for gen-115, 123, 124, 131, 132, 140, and 150, which ask what the word means. The other words in each question make it clear what is asked. In gen-124 the English has "Bundestag election", which is fine, because "Bundestag" is our English term. For gen-143 and gen-145 I agree with you, see finding 1. "Judge" and "judiciary" share only a root, and gen-144 already has "judge (Richter)".
- **"hâkim" in gen-143 to 145:** acceptable, and better than "yargıç", which would repeat "yargı" in the answer. Both words are normal Turkish for a judge, and the explanations of gen-143 and gen-145 name both. In gen-144, "hâkim" and "hüküm" share a root, but so do "Richter" and "rechtsprechend" in German.
- **Answers without brackets (gen-128, 146):** right. In gen-128 the meaning "milletvekili" or "member of parliament" would repeat the question. In gen-146 "dava" or "trial" would answer it. The explanations give all four meanings.
- **gen-111:** fine without a law. I found no provision that names this call. Depending on the case, § 111 or § 130 StGB can apply, so naming one would claim too much. The official answer supports the word "forbidden".
- **gen-117, 121, 123:** no sentence is wrong. gen-117 says "some exceptions, for example", gen-123 says "normally", and gen-121 explains only how to get over the hurdle itself. The rule about three constituencies applies today through the decision of the Constitutional Court of 30 July 2024, in the footnote to § 4 BWahlG. No need to mention it.
- **gen-104, 107, 109, 138, 139, 148:** correct, see the table.
- **gen-116:** good. "oy kullanabiliyorsanız" avoids "hak", which would point to the answer. "Seçim" and "election" stand in all four brackets.
- **gen-138, "ödeme emri işlemi":** good. It says what a Mahnverfahren leads to, and the explanation adds that it is about unpaid money.
- **gen-120, "servete bağlı seçim sistemi":** good.

### Planned glossary terms

All correct. Notes to add:

| Term | Note |
|---|---|
| Richter | Missing in the list: "yargıç", "judge". "hâkim" in gen-143 to 145, because "yargıç" repeats "yargı" |
| Pflicht | Missing in the list: "yükümlülük", "duty". Not "ödev" |
| Selbstständige | gen-135 has "kendi hesabına iş yapanlar" in the answer, so that "çalışan" stands only in the correct answer, as "Arbeitnehmer" does in German |
| Wahlkampf | "seçim mücadelesi" only in gen-116, to keep it apart from Wahlkampagne. Elsewhere "seçim kampanyası" is the natural word |
| passives Wahlrecht | EN "right to be elected" |

### What the facts were checked against

Laws from www.gesetze-im-internet.de unless another source is named.

| ID | Claim | Source |
|---|---|---|
| gen-102 | Bundesverdienstkreuz since 1951, the other two were GDR awards | German Wikipedia |
| gen-103 | Coalition from 2021 to 2024 at federal level | German Wikipedia (December 2021 to November 2024) |
| gen-104 | Protection from dismissal, at least four months after the birth | § 17 (1) MuSchG. An authority can allow exceptions, § 17 (2). The short text is still right |
| gen-105 | Polling stations close at 6 pm, then counting. The municipality sends the notification | §§ 47, 67, and 19 BWO |
| gen-106, 133 | Vote only in person, help only if someone cannot read or has a disability, free choice of helper | § 14 (4) and (5) BWahlG, § 57 BWO |
| gen-107, 109, 110 | Four years, President five years | Art. 39 and 54 GG |
| gen-108, 122 | Voting age, five principles | Art. 38 GG, § 1 BWahlG |
| gen-113, 117, 120 | First vote for a candidate, second vote for a party | § 1 (2) BWahlG |
| gen-117, 121, 123 | 5 percent of the second votes, exception for national minorities | § 4 (2) BWahlG with footnote |
| gen-119 | Polling station | § 14 (2) and (3) BWahlG |
| gen-120 | Prussia until 1918, weight by tax | German Wikipedia |
| gen-126 | Place and time in the notification | § 19 BWO |
| gen-129 | Bundesversammlung elects the President | Art. 54 GG |
| gen-135 | Right to join a union, for everyone | Art. 9 (3) GG |
| gen-136, 137 | Disputes between employees and employers | § 2 ArbGG |
| gen-138 | Three weeks after receiving the written dismissal, labour court. Mahnverfahren only for sums of money | § 4 KSchG, § 688 ZPO |
| gen-139 | Illegal parking is a regulatory offence | § 24 StVG, § 49 StVO |
| gen-140, 150 | Same vote as the professional judge, criminal courts, honorary office, only Germans | §§ 30 and 31 GVG, § 45a DRiG |
| gen-141 | Lawyer advises and represents, public prosecutor investigates | § 3 BRAO, § 160 StPO |
| gen-147 | Judges independent, bound only by the law | Art. 97 GG |
| gen-148 | Phone tapping only under conditions set by law | § 100a StPO |
| gen-149 | Denial in public or at a meeting | § 130 (3) StGB |

Open, not blocking: **gen-120** can go out of date. § 1 (2) BWahlG now speaks only of "Grundsätze der Verhältniswahl". The official answer still names both systems, and our explanation is right either way. Add it to the list in `docs/sources.md`.

### Not verified

- **gen-118:** a statement by Makkabi Deutschland that all its clubs are open to everyone. I found it only for TuS Makkabi Berlin (German Wikipedia). German Wikipedia speaks of over 30 clubs, the official question of about 40. The official answer supports the explanation.
- **From general knowledge, without a source, no error seen:** the early election of 2025 (gen-109), no penalty for not voting (gen-114, it fits the free election in Art. 38 GG), the election of the minister-president by the state parliament (gen-129), the title Oberbürgermeister (gen-131), and why small parties make it harder to form a government (gen-127).
- **Tone:** how natural the Turkish sounds is for the human to judge.

## Batch 3, round 2

Verdict: `APPROVE`

- **Findings:** all 10 points of round 1 are applied, and the texts are correct (gen-106, 111, 114, 118, 119, 120, 134, 142, 143, 145, 150).
- **gen-106:** still good. The sentence about choosing a helper was not needed. The three sentences now explain why answer 1 is wrong and support the marked answer.
- **gen-118:** confirmed. https://makkabi.de/ueber-uns/ (read on 2026-12-22, entry for March 2024) names this very question and says that all people can become members, whatever their religion or origin. The page also speaks of about 40 clubs. This closes the open point of round 1.
- **Nothing else changed:** I had not saved my own copy in round 1. I compared with the producer's test copy, written before my review. Its batch file has the same size and time as the one I read in round 1. Only these 11 items differ. I also read the 49 merged items again and saw no other change.
- **Data (own script):** the merged texts are the same as in `.sources/translations/m1-08-batch-3.json`. Against HEAD, only the 49 questions of the batch changed. German text, `correctIndex`, and image are unchanged in all 460. All 49 are `draft`. In total 167 are `draft`, 293 `none`, none `reviewed`. No em or en dashes in the batch. `npm run validate:content` passes.
- **Documents:** the new terms and notes, the rule "Comprehension comes first", the longer bracket rule, and the entry for Pflicht in `docs/glossary.md` are right and match the batch. The entry for gen-120 in `docs/sources.md` matches the law text. The section for batch 3 in `reviews/M1-08-uncertain.md` is correct except for the point below.

Open, not blocking:

1. `reviews/M1-08-uncertain.md`, gen-118: "which the reviewer has not checked" is out of date. The source is now checked, and the club's own page also says about 40 clubs.

The other points under "Not verified" in round 1 still apply.

## Batch 5, round 1

Verdict: `CHANGES_REQUESTED`

gen-201 to gen-250 without gen-204 and the pilot item gen-220, 48 questions, read from `.sources/translations/m1-08-batch-5.json`. No wrong official answer, no false explanation, and no question that gives away its answer. One English term and two Turkish sentences should be corrected.

### Checked

- All 48 questions were read in full, TR and EN against the German in `questions.json`. The answers are in the same order as the German. Negations (gen-245), numbers and years (gen-210, 213, 217 to 219, 230, 236, 237, 240, 246), and limiting words (gen-201, 221, 243, 244, 248, 249) are right. All answers complete their sentence.
- Own script: 48 items in the right order, four different answers each, full stops used the same way within each question, no em or en dashes, all 48 still `none` in `questions.json`. `npm run validate:content` passes, but it does not cover this file. The status `draft` can only be checked after the merge.
- I saved a copy of the batch file for round 2.

### Findings

#### Should be fixed

1. `minor`, **gen-210**, answer 3 EN: a "Parteitag" is a party congress. The SED also had "Parteikonferenzen", which are party conferences. The Turkish "parti kongresi" is right. Write `the 1st party congress of the SED`.
2. `minor`, **gen-239**, question TR: "hangi antlaşmalarla başka devletlerle" has two "ile" in a row and is hard to read. Write `Almanya Federal Cumhuriyeti ile başka devletler hangi antlaşmalarla Avrupa Ekonomik Topluluğunu (Europäische Wirtschaftsgemeinschaft) kurdu?`
3. `minor`, **gen-214**, explanation TR: "resmî adı … gold (altın) kelimesidir" is not a natural sentence. Write the last sentence as `Son rengin resmî adı gelb (sarı) değil, gold'dur (altın sarısı).`

#### Suggestions

4. **gen-213**, explanation: clear and fair, but it could say directly which answer counts. Second sentence TR: `Testteki resmî cevap 84 milyondur, dört cevap içinde buna en yakın olan da odur.` EN: `The official answer in the test is 84 million, which is also the closest of the four.`
5. **gen-231**, answer 4 EN: "joining together as the EU" is a little stiff. Better: `The term means European states joining together to form the EU.`

### Answers to the points in the brief

- **gen-213:** the figure is confirmed: Destatis, 21 December 2026, 83.2 million on 30 September 2026. 84 million is the closest answer (0.8 million away, 78 million is 5.2 million away). `docs/sources.md` already names gen-213 in the list of answers that can go out of date. Add the figures: "gen-213: Destatis gives 83.2 million for 30 September 2026 (read on 2026-12-22), and the number is falling. 84 million is still the closest of the four answers."
- **gen-243, 242, 248, 249, 250:** all claims are right, see the table. In gen-243, "normally" is needed and enough. gen-250 speaks about unemployment and not about pay, which is fine as support.
- **gen-222, 223, 227, 229, 233:** the nine neighbours and their positions are right.
- **gen-202:** the Warsaw Pact facts are right. "kimin tarafındaydı" fits all four answers.
- **gen-226:** right to leave Bild 4 without a name in the explanation. It looks like the flag of CEFTA, a trade agreement, which is not needed for the answer.
- **gen-244:** "kalfalık sınavı" is right: the Gesellenprüfung is the exam at the end of an apprenticeship in a craft (§§ 31 and 32 HwO). Answers without brackets are right too, because the meaning of Abitur would answer the question.
- **Length:** no change needed. In gen-206, 222, 231, 249, and 250 the difference is small. In gen-210 and gen-221 it comes from the language, and nothing was added to the correct answer.
- **gen-232, "Avrupa seçimi (Europawahl)":** right. "Avrupa Parlamentosu seçimi" would repeat the correct answer. Add this exception to the glossary note for Europawahl.
- **gen-247, "koruma" twice:** fine, the German does the same with "beschützt", "Schutz", and "Mutterschutz".
- **`imageAlt`:** I viewed all four pictures, and all details are right. gen-209 and gen-021 use the identical file, so the same text is right. In gen-216, "a large figure of a bird" is a good choice: two answers are eagles, so "eagle" would rule out the other two. The text for gen-235 names nobody, and the question itself gives the names.
- **History questions:** factual and respectful. gen-206 and gen-210 name the victims without drama, and gen-208 describes the Stasi correctly.
- **gen-201:** the official German has the typo "Niedersachen" in answer 4. Keep it in the German. The translations are right to use the correct name.

### Planned glossary terms

All correct. Notes to add:

| Term | Note |
|---|---|
| Europawahl | "Avrupa seçimi" in gen-232, because the usual term repeats the correct answer |
| Rheinbund | "Ren Konfederasyonu" is the usual Turkish name |
| Parteitag | Missing in the list: "parti kongresi", "party congress" |
| Erziehungsberechtigte | "veliler", EN "legal guardians" |
| Arbeitsamt | Old name, today Agentur für Arbeit |
| Foreign people | "Mihail Gorbaçov" and "Mikhail Gorbachev" (gen-211) are right, but the rule "Parties and people: as in German" needs the exception for names from other alphabets |

No apostrophe after Varşova Paktı and Avrupa Birliği fits our rule, because both are organisations. Treaties and laws keep it ("Schengen Anlaşması'nın", "Medeni Kanun'un"). Add this difference to the spelling rule.

### What the facts were checked against

Laws from www.gesetze-im-internet.de unless another source is named.

| ID | Claim | Source |
|---|---|---|
| gen-202, 205, 207, 210 | Warsaw Pact: founded 14 May 1955, GDR as a member, dissolved 1 July 1991 | German Wikipedia |
| gen-205 | European Defence Community failed in 1954 | German Wikipedia |
| gen-206 | Project of Gunter Demnig since 1992, last freely chosen home, brass plate | German Wikipedia |
| gen-207 | Rheinbund, 1806, initiative of Napoleon | German Wikipedia |
| gen-208 | Founded in February 1950, instrument of the SED | German Wikipedia |
| gen-209 | Meaning of hammer, compass, and ears of grain | German Wikipedia |
| gen-210 | Higher work quotas, Soviet tanks | German Wikipedia |
| gen-211 | Brandt Chancellor from 1969 to 1974, Nobel Peace Prize 1971 | German Wikipedia |
| gen-213 | 83.2 million | Destatis |
| gen-214 | Quoted sentence | Art. 22 (2) GG |
| gen-216 | Imperial crown of the kings and emperors | German Wikipedia |
| gen-219 | Two Plus Four Treaty, 12 September 1990, border with Poland | German Wikipedia |
| gen-222, 223 | Nine neighbours, border along Oder and Neisse | German Wikipedia (390 of 460 km are water) |
| gen-225 | About 9.2 million inhabitants | Statistik Austria |
| gen-226 | Twelve stars, not the number of members, unity | european-union.europa.eu, German Wikipedia (completeness) |
| gen-232 | Voting age 16 | § 6 EuWG |
| gen-234, 238 | Works in Strasbourg, Brussels, and Luxembourg | German Wikipedia |
| gen-235 | Kohl and Mitterrand in Verdun, 1984 | German Wikipedia |
| gen-236 | 27 members | German Wikipedia |
| gen-237, 239 | Rome, 25 March 1957, six states, in force 1 January 1958. Treaties of Paris in force 5 May 1955, NATO | German Wikipedia |
| gen-240 | Euro without cash 1999, cash 1 January 2002 | German Wikipedia |
| gen-241 | Written application, three months back | § 7 BEEG |
| gen-242 | Right to a place from the age of one | § 24 (2) and (3) SGB VIII |
| gen-243 | Registration outdoors, no permission | Art. 8 GG, § 14 VersammlG. Some states have their own law |
| gen-244 | Abitur is the highest school qualification, Prokura | German Wikipedia, § 49 HGB |
| gen-245 | Child under 14 | § 176 StGB |
| gen-246 | Age 18, marriage only when of age | §§ 2 and 1303 BGB |
| gen-247 | Six and eight weeks | § 3 MuSchG |
| gen-248, 249 | Right and duty of parents, state watches, parental custody | Art. 6 (2) GG, § 1626 BGB |
| gen-250 | More unemployment without vocational training. No favour or disadvantage | IAB (2019: 17 percent, against 5.2 percent overall), Art. 3 (3) GG |

### Not verified

- **gen-238 and gen-234:** Strasbourg as the "official" seat, and which bodies meet in Brussels and Luxembourg. The page of the European Parliament did not load.
- **gen-244:** the way to university for Meister without Abitur.
- **From general knowledge, no error seen:** the end of Kohl's time in office in 1998 (gen-215), the treaties with the Soviet Union and Poland in 1970 (gen-211), the founding day of the GDR (gen-217), the exact day in Verdun (gen-235), the first direct election in 1979 (gen-230), the date of the British exit (gen-236), the end of permanent border checks (gen-221), the six countries of the 1950s (gen-231), and the states that border Denmark, Luxembourg, and Czechia (gen-227, 229, 233).
- **Tone:** how natural the Turkish sounds is for the human to judge.

## Batch 5, round 2

Verdict: `APPROVE`

- **Findings:** all 5 points of round 1 are applied as proposed, and the texts are correct (gen-210, 213, 214, 231, 239).
- **Nothing else changed:** compared by script with my own copy from round 1, only these 5 questions differ, and only in the texts named there. This includes the four `imageAlt` texts, which are the same.
- **Data (own script):** the merged texts are the same as in `.sources/translations/m1-08-batch-5.json`. Against HEAD, only the 48 questions of the batch changed. German text, `correctIndex`, and image are unchanged in all 460. All 48 are `draft`. In total 215 are `draft`, 245 `none`, none `reviewed`. `npm run validate:content` passes.
- **`docs/glossary.md`:** the section "Europe", the other new terms, the apostrophe rule, and the rules for countries, cities abroad, and names from other alphabets are right and match the batch.
- **`docs/sources.md`:** the entry for gen-213 matches Destatis.
- **`reviews/M1-08-uncertain.md`:** the section for batch 5 is correct, and the note on gen-118 is now up to date.

The points under "Not verified" in round 1 still apply. None of them blocks the batch.
