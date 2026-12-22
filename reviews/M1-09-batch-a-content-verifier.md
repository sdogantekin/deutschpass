# M1-09 batch A content verification

## Round 1

Verdict: `CHANGES_REQUESTED`

State questions 003, 004, 006, 007, 009, and 010 without the seven pilot items, 89 questions, read from `.sources/translations/m1-09-batch-a.json`. No wrong official answer and no false explanation. Four explanations have an old ending that the glossary no longer allows. Everything else is fine.

### Checked

- **By script:** the file has exactly the 89 expected questions, in catalogue order. Together with the pilot items, equal German has equal translations, and every difference in the German shows up in TR and EN. The only German differences that disappear are "im", "das", and "des" before Saarland, which is right. Every question names its own state (the four city state questions in 007 name none, like the German). No question has two equal answers. No em or en dashes.
- **By reading:** all 89 items in full, TR and EN against the German, with the answers in their sentence. All answers complete their sentence, and none is hinted at by the wording.
- **Turkish endings:** all endings after states, cities, and German terms were listed by script and read one by one. All are right, including Mainz'tır, Koblenz'tir, Chemnitz'tir, Braunschweig'dır, Leipzig'dir, Zwickau'dur, Karlsruhe'dir, Eisenach'tır, Mannheim'dır, and Schleswig-Holstein'ın.
- **Data:** all 89 are still `none` in `questions.json`, so nothing is overwritten. The status `draft` can only be checked after the merge. None has a picture, so none needs an `imageAlt`. `npm run validate:content` passes.

### Findings

#### Must be fixed

1. `important`, **he-004, rp-004, sl-004, sn-004**, explanation TR and EN: they end with "check the current situation" ("güncel durumu kontrol et"). The glossary rule "Answers that can change" forbids this, because the answer in the test counts even if the law has changed. Use the common ending, as in by-004:
   - **he-004** TR: `Hessen'de yerel seçimlerde 18 yaşından itibaren oy kullanılabilir. Bu yaş sınırını eyaletler belirler ve bazı eyaletlerde sınır 16'dır. Bu cevap değişebilir. Sınavda resmî soru kataloğundaki cevap geçerlidir, sınavdan önce güncel kataloğa bak.`
   - **he-004** EN: `In Hesse, the voting age for local elections is 18. The states set this age limit, and in some states it is 16. This answer can change. In the test, the answer in the official question catalogue counts, so check the current catalogue before your test.`
   - **rp-004** TR: `Rheinland-Pfalz'ta yerel seçimlerde 18 yaşından itibaren oy kullanılabilir. Bu yaş sınırını eyaletler belirler ve bazı eyaletlerde sınır 16'dır. Bu cevap değişebilir. Sınavda resmî soru kataloğundaki cevap geçerlidir, sınavdan önce güncel kataloğa bak.`
   - **rp-004** EN: `In Rhineland-Palatinate, the voting age for local elections is 18. The states set this age limit, and in some states it is 16. This answer can change. In the test, the answer in the official question catalogue counts, so check the current catalogue before your test.`
   - **sl-004** TR: `Saarland'da yerel seçimlerde 18 yaşından itibaren oy kullanılabilir. Bu yaş sınırını eyaletler belirler ve bazı eyaletlerde sınır 16'dır. Bu cevap değişebilir. Sınavda resmî soru kataloğundaki cevap geçerlidir, sınavdan önce güncel kataloğa bak.`
   - **sl-004** EN: `In Saarland, the voting age for local elections is 18. The states set this age limit, and in some states it is 16. This answer can change. In the test, the answer in the official question catalogue counts, so check the current catalogue before your test.`
   - **sn-004** TR: `Sachsen'de yerel seçimlerde 18 yaşından itibaren oy kullanılabilir. Bu yaş sınırını eyaletler belirler ve bazı eyaletlerde sınır 16'dır. Bu cevap değişebilir. Sınavda resmî soru kataloğundaki cevap geçerlidir, sınavdan önce güncel kataloğa bak.`
   - **sn-004** EN: `In Saxony, the voting age for local elections is 18. The states set this age limit, and in some states it is 16. This answer can change. In the test, the answer in the official question catalogue counts, so check the current catalogue before your test.`
   - Glossary: add the four ids to the list "Used in" of the rule.

#### Suggestions

None for the texts. One line for `docs/sources.md`, see st-006 below.

### Answers to the points in the brief

- **003:** five years in 15 states, four in Bremen. All parliament names are right. No difference from the official answers.
- **004:** the voting age is the official one in all 16 states: 18 in by, he, rp, sl, and sn, 16 in the other 11. No difference from the official answers. The five states with 18 are already in `docs/sources.md`.
- **006, institutions:** all names are right. Bayern really says "politische Bildungsarbeit". The sentence "cevapta politische Bildung geçer" in by-006 is still true, because it speaks about the answer. Schleswig-Holstein has a Landesbeauftragter, and the other 15 states have a Landeszentrale, so the comparison in sh-006 is true.
- **006, st-006:** the producer's information is confirmed.
  - Tagesschau (8 December 2026): the AfD politician Ulrich Siegmund was elected Ministerpräsident and sworn in that day. German Wikipedia ("Kabinett Siegmund"): AfD minority government since 8 December 2026.
  - A joint statement on the website of the Landeszentrale (27 May 2026) says that the AfD election programme wants to replace it with a "Landesinstitut für staatspolitische Bildung und kulturelle Identität". The same website reports a motion of the AfD group of 15 January 2025 to abolish it (Drucksache 8/5020). I did not read the programme itself.
  - The Landeszentrale still exists: its website was online on 22 December 2026. The official answer is right today. I found no decision of the new government on it.
  - Keep it out of the explanation. Proposed line for the list of answers that can go out of date in `docs/sources.md`: `st-006 (Landeszentrale für politische Bildung in Sachsen-Anhalt): the party that has formed the state government since 8 December 2026 announced in its election programme that it would replace the institution (statement of 27 May 2026 on https://lpb.sachsen-anhalt.de/). It still existed on 2026-12-22. Check the institution and the BAMF catalogue before each release.`
- **007:** all capitals and side facts are right, including the four without a source: Hannover is the largest city of Niedersachsen, Lübeck the second largest of Schleswig-Holstein, Halle the second largest of Sachsen-Anhalt, and Wittenberg is the place where Luther worked. See the table.
- **009:** hb and hh are right. In Bremen, the head of government is Präsident des Senats and also has the title Bürgermeister. In Hamburg, the Zweiter Bürgermeister is the deputy.
- **010:** no explanation says more than is known. I checked the governments of all 16 states: each has a member responsible for justice, finance, and the interior, and none has a foreign minister or a senator for external relations. Some have "Internationales" as part of another office, for example in Bayern and Nordrhein-Westfalen. That is not a foreign minister, so the text stays true. Some members have more than one field, and the explanations do not deny this.
- **"In some states it is 16" (004):** true, but it is 11 of 16. No change needed, because by-004 has the same words.

### Planned glossary terms

All correct and used the same way in the batch. Notes to add:

| Term | Note |
|---|---|
| Landesparlament | Same translation as Landtag. The German word stands in brackets in be-003, hb-003, and hh-003 |
| Bezirksversammlung | Hamburg. Same translation as Bezirksverordnetenversammlung in Berlin |
| Präsident des Senates | Bremen. EN "president of the senate" |
| Zweiter Bürgermeister | Hamburg, deputy of the Erster Bürgermeister. EN "second mayor" |
| Senator für Außenbeziehungen | EN "senator for external relations". Only as a wrong office in 010. Not "dışişleri", which is the foreign minister |
| Landeshauptstadt | "başkenti" after the name of the state, otherwise "eyalet başkenti" |
| Ministers | adalet, maliye, içişleri, dışişleri bakanı. For senators "senatörü" instead of "bakanı" |

### What the facts were checked against

Read on 22 and 23 December 2026.

| Questions | Claim | Source |
|---|---|---|
| 003 | Length of the term in all 16 states | wahlrecht.de/landtage (updated 26 October 2026), German Wikipedia ("Landesparlament") |
| 003 | Names of the parliaments, Abgeordnetenhaus and Bürgerschaft | German Wikipedia |
| 004 | Voting age in 14 states | wahlrecht.de/kommunal (table updated May 2024, without Berlin and Hamburg), German Wikipedia ("Wahlrecht", entries for by, he, rp, sl, and sn checked there in April 2026) |
| hh-004 | 16 for the Bezirksversammlungen | German Wikipedia ("Wahlrecht") |
| by-004, sn-004 | 18 | Art. 1 GLKrWG (gesetze-bayern.de), § 15 SächsGemO (revosax.sachsen.de) |
| 006 | Names of the institutions | politische-bildung.de (joint site), German Wikipedia. Own websites for by, mv, rp, sh, and st |
| bw-007 | Karlsruhe capital of Baden, seat of the Federal Constitutional Court | German Wikipedia |
| by-007 | München largest, Nürnberg second largest | German Wikipedia |
| bb-007 | City of Brandenburg, Frankfurt (Oder) on the Polish border | German Wikipedia |
| he-007, mv-007, sn-007 | Frankfurt, Rostock, and Leipzig larger than the capital | German Wikipedia |
| ni-007 | Hannover largest city, Volkswagen in Wolfsburg | German Wikipedia: Hannover 558,051 inhabitants (2025), next Braunschweig with about 250,000 |
| rp-007 | Mainz largest, Koblenz first temporary seat of government | German Wikipedia |
| sh-007 | Kiel largest, Lübeck second largest | German Wikipedia |
| st-007 | Magdeburg largest, Halle second largest, Luther in Wittenberg | German Wikipedia |
| th-007 | Erfurt largest, Wartburg in Eisenach | German Wikipedia |
| 009 | Elected by the state parliament, titles in Bremen and Hamburg | German Wikipedia ("Ministerpräsident", "Senat der Freien Hansestadt Bremen", "Erster Bürgermeister") |
| 010 | Members of all 16 governments | German Wikipedia, articles on the current governments |

### Not verified

- **004:** the law texts of the states other than Bayern and Sachsen.
- **010:** the official websites of the state governments. I rely on Wikipedia.
- **sl-006:** the website of the Landeszentrale did not open (403). I rely on politische-bildung.de and Wikipedia.
- **From general knowledge, no error seen:** the seat of each state parliament as a separate fact, the two cities of the state of Bremen (hb-007), and the river Saar in both names (sl-007).
- **Tone:** how natural the Turkish sounds is for the human to judge.

## Round 2

Verdict: `APPROVE`

- **Finding of round 1:** fixed. he-004, rp-004, sl-004, and sn-004 have the proposed text, word for word, in TR and EN.
- **Nothing else changed:** compared by script with my own copy from round 1, only these four explanations differ. The merged texts are the same as in `.sources/translations/m1-09-batch-a.json`.
- **Data (own script):** 460 questions in the same order. Against HEAD, exactly the 89 questions of the batch changed. German text, `correctIndex`, and image are unchanged in all 460. All 89 are `draft`. In total 399 are `draft`, 61 `none`, none `reviewed`. `npm run validate:content` passes.
- **`docs/glossary.md`:** the new rows are correct and match the batch, including the added row for Regierender Senator (hh-009). The "Used in" list has the four new ids.
- **`docs/sources.md`:** the line for st-006 is neutral and as proposed.
- **`reviews/M1-09-uncertain.md`:** correct and complete for batch A. It names an overview of the Deutsches Kinderhilfswerk (July 2025) as a source for the voting ages. I did not open it, and the ages do not depend on it.

The points under "Not verified" in round 1 still apply. None of them blocks the batch.
