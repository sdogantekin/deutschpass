# M1-08 content verification, batch 6

## Round 1

Verdict: `CHANGES_REQUESTED`

gen-251 to gen-300 without the pilot items gen-254, 256, 263, and 287: 46 questions, read from `.sources/translations/m1-08-batch-6.json`. No wrong official answer, and no question that gives away its answer more than the German does. The Turkish explanation of gen-297 must be fixed. One Turkish answer (gen-268) can be misread, and some smaller points should be corrected.

### Checked

- **Translations:** all 46 questions were read in full, TR and EN against the German, in the same order of answers. Negations (gen-272, 285), numbers (gen-257, 261, 266 to 269, 296, 299), and modal verbs are right, except for the points below.
- **Script:** 46 items, four different answers each in both languages, no em or en dashes, all 46 still `none` in `questions.json`. The status `draft` can only be checked after the merge.
- **`npm run validate:content`:** "Content is valid." It does not cover this unmerged file.
- **Tone:** questions about family, religion, customs, and discrimination are neutral and respectful. I found no stereotypes and nothing patronising. gen-299 describes the guest workers fairly.
- A copy of the batch file is saved for round 2.

### Findings

#### Must be fixed

1. `important`, **gen-297**, explanation TR and EN. The facts are right, the text is not clear enough.
   - "2025'te Almanya'da doğan çocukları" reads as "children born in Germany in 2025".
   - Destatis counts people born in Germany only if both parents immigrated. The text leaves this out.
   - "Check the current situation" can mislead: a learner who looks up the statistics finds Poland and may choose the wrong answer. Point to the question catalogue instead.
   - TR: `Sınavdaki doğru cevap Türkei, yani Türkiye'dir. Almanya'da doğan ve anne babasının ikisi de göç etmiş olan kişiler de sayılırsa, 2025'te en büyük grup Türkiye kökenlilerdi. Yalnızca kendisi göç etmiş olanlar sayılırsa Polonya ilk sıradaydı. Bu cevap değişebilir, sınavdan önce güncel resmî soru kataloğuna bak.`
   - EN: `The correct answer in the test is Türkei (Turkey). In 2025, people with roots in Turkey were the largest group if people born in Germany to two immigrant parents are counted too. Among people who had immigrated themselves, Poland came first. This answer can change, so check the current official question catalogue before your test.`

#### Should be fixed

2. `minor`, **gen-268**, answer 4 TR (the correct one): "ondan fazla dil" can also be read as "more languages than that". "Sınavını yapmak" is a literal translation of "die Prüfung machen", in Turkish one enters an exam.
   - Answer 4: `Teori sınavına belki kendi ana dilinde girebilir. Seçilebilecek 10'dan fazla dil vardır.`
   - Explanation, first sentence: `Teori sınavına Almancanın yanında bazı yabancı dillerde de girilebilir, Türkçe ve İngilizce bunların arasındadır.`
3. `minor`, **gen-251**, explanation TR and EN: the right to an upbringing without violence is true, but it does not say why there can be a punishment. The criminal law does (§ 223 StGB).
   - TR: `Bir çocuğa vurmak yaralama suçu (Körperverletzung) sayılabilir, bunu yapan anne baba olsa bile. Medeni Kanun'a (Bürgerliches Gesetzbuch) göre çocukların şiddetsiz yetiştirilme hakkı vardır. Bestrafen "cezalandırmak" demektir.`
   - EN: `Hitting a child can be a criminal offence (Körperverletzung), even if a parent does it. Under the Civil Code (Bürgerliches Gesetzbuch), children have the right to be brought up without violence. Bestrafen means "to punish".`
4. `minor`, **gen-291**, explanation TR and EN: not all church members pay church tax. Orthodox and many free churches do not collect it, and a few parishes collect it themselves. This matters to Christian readers from these churches.
   - TR: `Kilise vergisini (Kirchensteuer) bu vergiyi alan kiliselerin üyeleri öder, özellikle Katolik ve Protestan kiliselerinin üyeleri. Vergiyi genellikle vergi dairesi (Finanzamt) kiliseler adına toplar. Kirche "kilise", Steuer "vergi" demektir.`
   - EN: `Church tax (Kirchensteuer) is paid by members of the churches that charge it, above all the Catholic and Protestant churches. The tax office (Finanzamt) usually collects it for them. Kirche means "church" and Steuer means "tax".`
5. `minor`, **gen-298**, explanation, last sentence, TR and EN: "the largest group of foreigners" leaves out the Soviet soldiers, and I found no source for it. A source confirms the share among the contract workers.
   - TR: `1989'un sonunda sözleşmeli işçilerin yaklaşık üçte ikisi Vietnamlıydı.`
   - EN: `At the end of 1989, about two thirds of the contract workers were Vietnamese.`
6. `minor`, **gen-282**, question TR: "hangi gönüllü işi üstlenmek zorundadır" contradicts itself (voluntary, but compulsory). The English "unpaid role" avoids this. Do not use "görev", which would repeat "görevliliği" in the correct answer. Write `Alman vatandaşları, kendilerinden istendiğinde hangi ücretsiz işi (Ehrenamt) üstlenmek zorundadır?`
7. `minor`, **gen-286**, answers TR and EN: all four stand only in German, so the learner cannot understand the choices. The reason is good (the usual Turkish term repeats "çalışan" from the question), but literal meanings avoid the problem and follow our rule for names.
   - TR: `Betriebsrat (işyeri konseyi)`, `Betriebsprüfer (vergi denetçisi)`, `Betriebsgruppe (işyeri grubu)`, `Betriebsmanagement (işletme yönetimi)`
   - EN: `the Betriebsrat (works council)`, `the Betriebsprüfer (tax auditor)`, `the Betriebsgruppe (workplace group)`, `the Betriebsmanagement (company management)`
   - Explanation TR: `Betriebsrat, çalışanların seçtiği işyeri çalışan temsilciliğidir. Çalışanların şikâyetlerini alır ve haklı bulursa işverenle görüşür. Betrieb "işyeri, işletme", Rat burada "kurul" demektir.`
   - Explanation EN: `The Betriebsrat is elected by the employees. It receives their complaints and takes them up with the employer if it finds them justified. Betrieb means "company" or "workplace", and Rat means "council" here.`
8. `minor`, **gen-269**, question and answers TR: "neye hakkı vardır?" with "bir spor kulübünde yere" and "anaokulunda bir yere" is hard to read, and "bir yere" also means "somewhere".
   - Question: `Almanya'da üç yaşından okula başlayana kadar çocuklar için aşağıdakilerden hangisi yasal bir haktır?`
   - Answers: `aylık harçlık`, `bir spor kulübünde yer`, `anaokulunda yer`, `tatil etkinlik kartı`
9. `minor`, **gen-258**, question TR: "neyi yapabilir?" is not idiomatic and loses "darf". Write `Almanya'da gençlik dairesinin (Jugendamt) neye yetkisi vardır?`
10. `minor`, **gen-280**, answer 1 TR: "hiçbir şey yapmamanız gerekir" means "you must not do anything". Write `hiçbir şey yapmanız gerekmez.`

#### Suggestions

11. **gen-262**, answers TR. Answer 1: `Hiç kimse örneğin engeli yüzünden mağdur edilemez.` ("bir engeli" is odd.) Answer 4: `Kanuna göre herkes her yıl dezavantajlı gruplara para bağışlamak zorundadır.` ("herkes için kanundur" copies the German.)
12. **gen-271 and gen-293**, questions TR, more natural: `Aşağıdakilerden hangisi Almanya'da bir Noel geleneğidir?` and `Aşağıdakilerden hangisi Almanya'da bir Paskalya geleneğidir?`
13. **gen-283**, answer 1 TR: "olduğu gibi bırakırım" means "I leave it unchanged". Better: `Faturayı bir kenarda bırakırım.`
14. **gen-253**, explanation TR, first sentence: `Yeni evine taşındıktan sonra kayıt için iki haftan var.` ("eve girdikten sonra" can mean walking in.)
15. **gen-264**, question TR: "bayram" does not fit Rosenmontag or the Oktoberfest well. Better: `Almanya'da insanlar hangi kutlamada renkli kostümler giyer ve maske takar?`
16. **gen-288**, answer 3 TR, smoother: `Almanya Federal Cumhuriyeti Anayasası'ndan`. The explanation could also name the link. Add at the end of the second sentence, TR: `Almanya'nın özel sorumluluğu buradan gelir.` EN: `Germany's special responsibility comes from this.`

### Answers to the points in the brief

- **gen-297, source:** confirmed. Destatis press release 377 of 29 October 2026 says that people with a Turkish immigration history were the largest group in 2025, and the second largest group among those who immigrated themselves, after people born in Poland. It counts people who immigrated since 1950, or whose parents both did. Text for `docs/sources.md`, instead of the present entry for gen-236 and gen-297:

  ```
  - gen-236 (number of EU members).
  - gen-297 (largest group of migrants): Destatis, press release 377 of 29 October 2026 (https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/10/PD26_377_122.html, read on 2026-12-22). In 2025, about 2.6 million people had a Turkish immigration history, the largest group. This counts people who immigrated themselves (about 1.5 million) and people born in Germany whose parents both immigrated (about 1.2 million). Among people who immigrated themselves, those born in Poland were the largest group and those born in Turkey the second largest. The official answer stays "Türkei", but BAMF may change it.
  ```
- **gen-265:** right in Turkish. "Evlendirme dairesi" contains "evlenmek" and would answer the question, while "Standesamt" does not. English is right to translate, because "registry office" gives no hint. Add this as an exception to the glossary note for Standesamt.
- **gen-286:** see finding 7.
- **gen-270, 279, 294:** right to leave the German word alone. All three ask for its meaning, and the explanations give it.
- **gen-264:** right to leave "Rosenmontag" alone. Any translation would name the carnival. The explanation makes it clear.
- **gen-257 and 261, "temel ortaokul":** acceptable, because "(Hauptschule)" stands next to it and gen-261 explains the school. It is not an established Turkish term, so always keep the German name.
- **gen-277, 278, 289:** the rebuilt sentence is good. "Tek nedeni" keeps "nur deshalb", and all twelve answers fit grammatically.
- **gen-290:** "satıcıya şikâyette bulunmak" is right, and the explanation warns well against "reklam yapmak".
- **gen-280 and 283:** "itiraz" for both is right, Turkish has no everyday pair for them. The German word in the explanation keeps them apart.
- **gen-283:** precise enough. One month is the rule in § 70 VwGO. In Bavaria, Lower Saxony, and North Rhine-Westphalia, the Widerspruch no longer exists in many areas. The advice to read the Rechtsbehelfsbelehrung covers this.
- **gen-266:** right. "Generally" and the note about local rules are needed: Munich has 7 am for music and similar noise.
- **gen-268:** the law names 14 foreign languages, including Turkish and English.
- **gen-275:** right. The spouse who applies needs a lawyer. The other one can agree without one, and the text does not say otherwise.
- **gen-299, 300:** all years are right.
- **gen-295:** neutral. It explains the holidays and says that people of all religions and of none live in Germany.

### Planned glossary terms

All usable. Notes to add:

| Term | Note |
|---|---|
| Hochschule | Always with "(Hochschule)". In Turkey, a "yüksekokul" is not a university, but the German word includes universities |
| Einspruch, Widerspruch | Missing in the list: both "itiraz", "objection", always with the German word. Einspruch at the tax office, Widerspruch at most other authorities |
| Hauptschule | Missing: "temel ortaokul", "lower secondary school", always with the German name |
| Ehrenamt | Missing: "ücretsiz iş", "unpaid role" in gen-282, because the duty contradicts "gönüllü" |
| Standesamt | Only German in the Turkish answers of gen-265 |
| Betriebsrat | "işyeri konseyi" in the answers of gen-286, because the usual term repeats a word of the question |
| Schwarzarbeiter | Someone who works undeclared, not someone without a residence permit. Only as an answer in gen-299 |
| Volkshochschule, Rosenmontag | Missing: stay German |
| Kirchensteuer | Missing: "kilise vergisi", "church tax" |

### What the facts were checked against

Laws from www.gesetze-im-internet.de unless another source is named. All read on 2026-12-22.

| ID | Claim | Source |
|---|---|---|
| gen-251 | Upbringing without violence, bodily harm is a crime | § 1631 (2) BGB, § 223 StGB |
| gen-252, 272 | Only one marriage at a time, a second one is a crime | § 1306 BGB, § 172 StGB |
| gen-253 | Two weeks to register | § 17 (1) BMG |
| gen-255, 273 | Advice on bringing up children | §§ 16 and 28 SGB VIII |
| gen-257, 261 | Evening school for adults, leads to the Abitur | German Wikipedia. Some teach in the morning, so "mostly" is right |
| gen-258 | Taking a child into care in urgent danger, family court if the parents object | § 42 SGB VIII |
| gen-258 | Child benefit is paid by the Familienkasse | § 70 EStG, German Wikipedia |
| gen-259 | Information about occupations and training | § 33 SGB III |
| gen-262, 281 | Quoted sentence, equality | Art. 3 GG |
| gen-264 | High point of carnival, Rhineland, parades | German Wikipedia |
| gen-265 | Marriage is registered at the Standesamt | § 12 PStG |
| gen-266 | 10 pm to 6 am, local differences | German Wikipedia, with the laws of several states |
| gen-268 | Languages of the theory test | Annex 7, no. 1.3 FeV |
| gen-269 | Right to a place from three, and from one | § 24 (2) and (3) SGB VIII |
| gen-270 | Institution for adult and continuing education | German Wikipedia |
| gen-274 | Privacy of letters, opening a sealed letter | Art. 10 GG, § 202 StGB |
| gen-275 | Court decides, lawyer needed | § 1564 BGB, § 114 FamFG |
| gen-276 | No form and no deadline | German Wikipedia |
| gen-277, 278, 289 | Motherhood, disability, ethnic origin, job applications | §§ 1, 2, 3, and 7 AGG |
| gen-280 | Objection within one month | §§ 347 and 355 AO |
| gen-282 | Duty of all voters, refusal only for important reasons | § 11 BWahlG |
| gen-283 | One month, notice at the end of the letter, exceptions in the states | § 70 VwGO, § 37 (6) VwVfG, German Wikipedia |
| gen-285 | Businesses owe value added tax | § 13a UStG |
| gen-286 | Complaints of employees | § 85 BetrVG |
| gen-290 | Repair or replacement, two years from delivery | §§ 437, 438, and 439 BGB |
| gen-291 | Collected by the tax offices, not by all churches | German Wikipedia |
| gen-292 | Freedom of religion | Art. 4 GG |
| gen-294, 296 | Fiftieth day of Easter, Holy Spirit, meaning of Advent, four Sundays, 1 November | German Wikipedia |
| gen-297 | Largest group | Destatis, press release 377 |
| gen-298 | Agreements with Poland (1963), Mozambique (1979), and Vietnam (1980) | German Wikipedia, Destatis (Poland) |
| gen-299 | Recruitment stopped on 23 November 1973, many stayed | Destatis, press release 377 |
| gen-300 | Italy 1955, Spain 1960, Turkey 1961, Portugal 1964 | Destatis, press release 377. Portugal and "first of its kind": German Wikipedia |

### Not verified

- **gen-298:** that the Vietnamese were the largest group of all foreigners in 1989. The bpb pages I tried did not exist. Finding 5 avoids the claim.
- **gen-288:** I found no page at bpb.de for the number of around six million, which is general knowledge. No error seen.
- **From general knowledge, no error seen:** customs at Christmas, Easter, Halloween, and New Year's Eve (gen-271, 293), the Christian origin of the holidays (gen-295), what a Hausordnung contains (gen-279), the meaning of Betriebsgruppe (gen-286), and coming of age at 18 (gen-267, checked in batch 5).
- **Tone:** how natural the Turkish sounds, including "işyeri konseyi", is for the human to judge.

## Round 2

Verdict: `APPROVE`

- **Findings:** all 16 points of round 1 are applied as proposed, and the texts are correct (gen-251, 253, 258, 262, 264, 268, 269, 271, 280, 282, 283, 286, 288, 291, 293, 297, 298).
- **Nothing else changed in the batch:** compared by script with my own copy from round 1, only these 17 questions differ, and only in the texts named there.
- **Six earlier items (gen-072, 073, 075, 213, 236, by-004):** against HEAD, only the explanation changed. The facts are the same, only the ending is new. It is clear and correct in TR and EN, and it solves the problem of finding 1: the answer in the catalogue counts, not the latest news. No translated text in `questions.json` has the old advice any more.
- **Data (own script):** the merged texts are the same as in `.sources/translations/m1-08-batch-6.json`. Against HEAD, only the 46 questions of the batch and the six items changed. German text, `correctIndex`, and image are unchanged in all 460. All 300 general questions and 10 state questions are `draft`, 150 are `none`, none `reviewed`. No em or en dashes in the changed texts. `npm run validate:content` passes.
- **`docs/glossary.md`:** the new terms, the rule "Answers that can change", and the sections "Festivals and customs" and "Migration" are right and match the questions.
- **`docs/sources.md`:** the entry for gen-297 matches the press release, and gen-236 has its own entry.
- **`reviews/M1-08-uncertain.md`:** the section for batch 6 is correct.
- **`reviews/M1-07-pilot.md`:** compared by script, all 30 questions match `questions.json` (questions, answers, correct answer, explanations, image descriptions).

The points under "Not verified" in round 1 still apply, except gen-298, where the claim is gone. None of them blocks the batch.
