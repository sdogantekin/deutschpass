# M1-08 content verification, batch 4

## Round 1

Verdict: `CHANGES_REQUESTED`

gen-151 to gen-200 without the pilot item gen-178, 49 questions, read from `.sources/translations/m1-08-batch-4.json` (own copy saved, SHA-1 `0222af6a`). No wrong official answer, no answer that is given away, and no explanation that contradicts the marked answer. The changes are small. The most important one is gen-162, where a historical claim is not accurate.

Rights questions were left out, as instructed.

### Checked

- **Translations:** all 49 questions were read in full, TR and EN against the German in `questions.json`. The answers are in the same order. Negations (gen-159, 168), years, dates, and numbers are right. All answers complete their sentence, and the Turkish endings are right.
- **English explanations:** all 49 read with special care. They match the Turkish and are free of errors except for the points below.
- **Own script:** 49 items, only gen-178 missing, four different answers each in both languages, no em or en dashes. Only gen-176, 181, and 187 have a picture, and only these have an `imageAlt`. In `questions.json`, none of the 49 has a translation yet. `npm run validate:content` passes, but it does not cover this file. The status `draft` can only be checked after the merge.
- **Order of answers:** the app keeps the catalog order (`docs/decisions.md`), so "the second answer" in gen-171 is safe.

### Findings

#### Should be fixed

1. `minor`, **gen-162**, explanation: "The National Socialists executed Stauffenberg and more than 200 other people" is not accurate. Stauffenberg was shot in the night to 21 July on the orders of General Friedrich Fromm (LeMO, German Wikipedia). The number is not certain either: German Wikipedia has "mehr als 200" people executed later in the article on the attack, but "insgesamt etwa 200" in the article on Hitler. "About 200" is safe.
   - TR: `Stauffenberg, Alman ordusunda (Wehrmacht) subaydı ve nasyonal sosyalizme karşı direnişe katıldı. 20 Temmuz 1944'te Hitler'in karargâhına bomba koydu, ama Hitler hayatta kaldı. Stauffenberg aynı gece bir generalin emriyle kurşuna dizildi. Nasyonal sosyalistler, darbe girişimi nedeniyle yaklaşık 200 kişiyi idam etti.`
   - EN: `Stauffenberg was an officer in the German armed forces (Wehrmacht) and joined the resistance against National Socialism. On 20 July 1944, he placed a bomb in Hitler's headquarters, but Hitler survived. Stauffenberg was shot that same night on the orders of a general. The National Socialists executed about 200 people because of the attempted coup.`
2. `minor`, **gen-183**, explanation: it never names the 1950s, so it does not support the marked answer. "After the war" could even point to the 1940s. "beklenmedik kadar hızlı" is also wrong Turkish.
   - TR: `Federal Cumhuriyet'in ekonomisi 1950'li yıllarda beklenenden çok daha hızlı büyüdü. O dönemin ekonomi bakanı Ludwig Erhard bu yükselişin simgesi oldu. Wirtschaft "ekonomi", Wunder "mucize" demektir.`
   - EN: `In the 1950s, the economy of the Federal Republic grew much faster than expected. Ludwig Erhard, the economics minister of the time, became a symbol of this growth. Wirtschaft means "economy" and Wunder means "miracle".`
3. `minor`, **gen-184**, explanation: it does not say how the resolution and the founding are connected, but that is the question. The declaration of independence names the resolution itself, next to a "natural right". This is a fact about the text and takes no side.
   - TR, last sentence: `İsrail Devleti 14 Mayıs 1948'de ilan edildi. Bağımsızlık bildirgesi, dayanaklarından biri olarak bu kararı gösterir.`
   - EN, last sentence: `The State of Israel was proclaimed on 14 May 1948. Its declaration of independence names this resolution as one of its foundations.`
4. `minor`, **gen-187**, question TR: "Hangi Alman devletinin üzerinde çekiç …" first reads as if the hammer were on the state. Write `Hangi Alman devletinin bayrağı siyah, kırmızı ve altın sarısı renklerdeydi ve üzerinde çekiç, pergel ve başak çelengi vardı?`
5. `minor`, **gen-193**, explanation TR, last sentence: "uçağın yanında" means "next to the plane", and "kara yolu ve trenle" lacks an ending. Write `Batı Berlin'e uçağın yanı sıra kara yoluyla ve trenle de gidilebiliyordu.`
6. `minor`, **gen-163**, explanation:
   - TR: "yıktı" means that all of them were torn down. LeMO says "stark beschädigt oder ganz zerstört". Use the word of the question: `… sinagoglara, Yahudilere ait dükkânlara ve evlere saldırıp bunları tahrip etti ve Yahudileri öldürdü.`
   - EN: it is "On the night of", not "In the night of": `On the night of 9 to 10 November 1938, the National Socialists attacked and destroyed …`

#### Suggestions

7. **gen-181**, explanation TR: "bir af dileme olarak" is stiff. Better: `Bu hareket, Almanların İkinci Dünya Savaşı'nda işlediği suçlar için af dilemek olarak anlaşıldı.`
8. **gen-190**, explanation TR: the second sentence has no object. Better: `Bu devlete Türkçede genellikle Doğu Almanya denir.` The next sentence can then start with `Adında "demokratisch" geçse de bir diktatörlüktü.`
9. **gen-199**, explanation TR: `Bu bakanlık hem gizli servis hem de gizli polisti: …`
10. **gen-169**, explanation EN: "and this founded the Federal Republic" is stiff. Better: `The constitution (Grundgesetz) was proclaimed on 23 May 1949, and with it the Federal Republic was founded.`
11. **gen-176**, `imageAlt`: the picture also shows two small purple spots inside area 1 (Bremen and Bremerhaven). Add at the end, TR: `1 numaralı bölgenin içinde iki küçük mor alan var.` EN: `Inside area 1, there are two small purple spots.` This does not hint at the answer.

### Answers to the points in the brief

- **"Alman Demokratik Cumhuriyeti (DDR)" in gen-172, 192, 195, 197, 198, 200:** right. "Doğu" would point to the Soviet zone in the east and to the eastern states, and the German has no such hint. The explanations then name "Doğu Almanya", so the learner makes the link. The other questions can keep "Doğu Almanya (DDR)". Add the exception to the glossary.
- **gen-153, "ne oldu?":** right. A literal "ne vardı?" would not be natural, and all four answers fit.
- **gen-162, "suikast girişimi":** right, and better than "suikast", which can be read as a successful killing. It does not hint, because the question names only the person.
- **gen-173, localised abbreviations:** right. BM, AB, UN, and EU are what readers know, and the explanation gives the German names. "North Atlantic Treaty Organization" for Nordatlantikpakt is fine.
- **gen-184, "karar" twice:** acceptable. The answers differ by who decided (the United Nations or the Zionist Congress), so they cannot be confused. The explanation is neutral.
- **gen-196, "Die Wende" (dönüm noktası):** right. The question asks why the name is used, not what the word means, and "turning point" does not favour any of the four answers.
- **gen-190:** correct. German Wikipedia says that research agrees at least on calling the GDR a dictatorship.
- **Tone:** factual and respectful. The perpetrators are named in gen-157, 159, 161, 162, 163, and 164. There are no memory jokes in the texts on National Socialism. The memory aids in gen-171, 174, and 194 are about words or years and are fine. In gen-162, the general is mentioned without his name, which is enough here.
- **`imageAlt`:** I viewed all three pictures. gen-181 and gen-187 are right in every detail and do not name the man or the state. For gen-176 see point 11.

### Planned glossary terms

All correct and used the same way in the batch. Notes to add:

| Term | Note |
|---|---|
| DDR | "Alman Demokratik Cumhuriyeti (DDR)" in the questions gen-172, 192, 195, 197, 198, and 200, because "Doğu" points to the answer |
| Reichskanzler, Reichspräsident | EN "Reich Chancellor", "Reich President" |
| Wende | Missing in the list: "dönüm noktası", "turning point" |
| Attentat (20 July 1944) | Missing in the list: "suikast girişimi", "assassination attempt" |
| Ministerium für Volksbildung | EN "Ministry of National Education" |

### What the facts were checked against

"LeMO" is dhm.de/lemo or hdg.de/lemo. "WP" is German Wikipedia. Read on 2026-12-22.

| ID | Claim | Source |
|---|---|---|
| gen-151, 188, 189, 191 | Wall from 13 August 1961, around all of West Berlin, 28 years, opened on the evening of 9 November 1989 | WP Berliner Mauer |
| gen-152, 155, 156 | Hindenburg appointed Hitler on 30 January 1933 | LeMO |
| gen-153, 154, 179 | Surrender in force on 8 May 1945, Hitler's death on 30 April, end in Asia on 2 September | WP Kapitulation der Wehrmacht, Adolf Hitler, Zweiter Weltkrieg |
| gen-157 | Laws without parliament from March 1933, end of the other parties, opponents in concentration camps | LeMO |
| gen-158 | Council republic: councils are elected | WP Räterepublik |
| gen-159, 170 | One-party law of 14 July 1933 | LeMO, WP |
| gen-160 | 1914 to 1918, attack on Poland on 1 September 1939 | WP |
| gen-161 | Nuremberg Laws of 15 September 1935 took political rights from Jews. Genocide of the Sinti and Roma | LeMO, WP Zweiter Weltkrieg |
| gen-162 | Bomb, death of Stauffenberg, number of executions | LeMO, WP: see finding 1 |
| gen-163, 164 | Night of 9 to 10 November, directed by the regime, Jews murdered. At least 30,000 arrested from 10 November (WP), over 30,000 taken to camps (LeMO). Name Reichspogromnacht | LeMO, WP |
| gen-165, 180 | Adenauer 1949 to 1963, among the founders of the CDU. Erhard second Chancellor | WP |
| gen-166 | From 4 September 1989 in Leipzig, freedom to travel, "Wir sind das Volk" | LeMO, WP |
| gen-167, 175, 177 | The four powers took over the government on 5 June 1945, four zones, four sectors in Berlin | WP Viermächte-Status, Kapitulation der Wehrmacht, Deutschland |
| gen-168 | Japan allied with Germany, pact of 27 September 1940 | LeMO |
| gen-169, 172, 174 | 23 May and 7 October 1949, Soviet zone, three western zones | WP |
| gen-173 | Coal and Steel Community 1951 with Germany, NATO 9 May 1955, United Nations 1973, EU treaty signed in 1992 and in force in 1993 | WP |
| gen-176 | Position of the zones, Bremen as an American exclave | WP Besatzungszone, Bremen, and the picture |
| gen-181 | 7 December 1970, memorial, understood as a request for forgiveness | WP Kniefall von Warschau, almost word for word |
| gen-183 | Unexpectedly fast growth, 1950s, Erhard minister 1949 to 1963 | LeMO, WP |
| gen-184 | Resolution 181 of 29 November 1947, proclamation on 14 May 1948, reference to the resolution | WP UN-Teilungsplan, quoting the declaration |
| gen-185 | The Berlin Wall was part of the Iron Curtain | WP Eiserner Vorhang |
| gen-186 | Over 700 places, free elections, holiday until 1990 | LeMO, WP |
| gen-187 | Coat of arms on the flag from 1 October 1959 | WP |
| gen-192, 194, 195, 197, 198, 200 | The five states, accession on 3 October 1990 | Art. 1 Einigungsvertrag (gesetze-im-internet.de) |
| gen-193 | Transit by road and rail between the Federal Republic and West Berlin | WP Transitverkehr durch die DDR |
| gen-196 | Only free election of the Volkskammer on 18 March 1990 | WP Volkskammerwahl 1990 |
| gen-197, 200 | Thuringia borders on Hesse and Bavaria, Mecklenburg-Vorpommern on Schleswig-Holstein and the Baltic Sea | WP |
| gen-199 | Short name, secret service and secret police | WP |

### Not verified

- **From general knowledge, without a source, no error seen:** the religions of the buildings in gen-182, "best-known cities" in gen-198 (Leipzig and Dresden), the years of Kiesinger, Schmidt, Brandt, and Schröder as later Chancellors (gen-165, 180), the social market economy (gen-171), and the word origins in gen-194 and gen-196.
- **bpb.de:** the pages I tried did not lead to the topics, so no claim rests on it.
- **gen-162:** the exact number of people executed. The sources differ, so "about 200" is the safe wording.
- **Tone:** how natural the Turkish sounds is for the human to judge.

## Round 2

Verdict: `APPROVE`

- **Findings:** all 11 points of round 1 are applied in 11 items (gen-162, 163, 169, 176, 181, 183, 184, 187, 190, 193, 199), and the texts are correct.
- **gen-162:** naming General Friedrich Fromm is better than my proposal and matches LeMO. "About 200" and "yaklaşık 200" fit the sources.
- **Nothing else changed:** compared field by field with my saved copy of round 1, only the fields named in the findings differ.
- **Data (own script):** the merged texts are the same as in `.sources/translations/m1-08-batch-4.json`. Against HEAD, only the 49 questions of the batch changed. German text, `correctIndex`, and image are unchanged in all 460. All 49 are `draft`. In total 264 are `draft`, 196 `none`, none `reviewed`. No em or en dashes in the batch. `npm run validate:content` passes.
- **Documents:** the new entries in `docs/glossary.md` match the batch, and the DDR exception names the right six questions. The section for batch 4 in `reviews/M1-08-uncertain.md` is correct.

No open findings. The points under "Not verified" in round 1 still apply.
