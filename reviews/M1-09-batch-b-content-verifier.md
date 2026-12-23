# M1-09 batch B content verification

## Round 1

Verdict: `CHANGES_REQUESTED`

State questions 001, 002, 005, and 008 without the three pilot items, 61 questions, read from `.sources/translations/m1-09-batch-b.json`. No wrong official answer and no false explanation. Two items must change: hb-005 (the bacon hook) and the image description of bb-008. Everything else is fine, with three small suggestions.

### Checked

- **By script:** the file has exactly the 61 expected questions. Together with the pilot items, equal German has equal translations, and every difference in the German shows up in TR and EN. No question has two equal answers. All 30 picture questions have an `imageAlt`, no other question has one, and none names a state. The same coat of arms has the same description everywhere (16 descriptions). No em or en dashes.
- **By reading:** all 61 items in full, TR and EN against the German. State names are right, and no question or answer hints at the correct answer more than the German does.
- **Pictures:** all 30 opened and compared with both descriptions. Order, figures, colours, the eight stars of Thüringen, and the positions of the numbers on the maps are right, apart from the gap in bb-008 and sh-008 below. The picture supports `correctIndex` in all 30, and every "other coat of arms" and "other number" in the explanations is right.
- **Turkish endings:** listed by script and read one by one. All are right, including Plauen'dir, Potsdam'dadır, Main'ın, Mainz'ı, Pfalz'ı, and Lippe'yi.
- **Data:** all 61 are still `none` in `questions.json`, so nothing is overwritten. The status `draft` can only be checked after the merge. `npm run validate:content` passes.

### Findings

#### Must be fixed

1. `important`, **bb-008**, image description TR and EN: only number 4, the correct answer, has "a small blue state inside it". In the picture, number 1 has one too (Bremen in Niedersachsen). So the description is incomplete and marks the correct answer. Describe 4 by its position only. The explanation can stay.
   - TR, end of the text: `4: doğu sınırında, 3'ün güneyinde.`
   - EN, end of the text: `4: on the eastern border, south of 3.`
2. `minor`, required by the brief, **hb-005**, explanation TR and EN: replace the Speckflagge hook.
   - TR: `Bremen'in bayrağında en az sekiz şerit vardır, kırmızı ve beyaz şeritler sırayla gelir. Aklında kalsın: eyaletin armasında da kırmızı zemin üzerinde gümüş renkli bir anahtar vardır. Armalarda gümüş, beyaz yerine geçer.`
   - EN: `Bremen's flag has at least eight stripes, red and white in turn. To remember it: the state's coat of arms has a silver key on a red background. In coats of arms, silver stands for white.`

#### Suggestions

3. `minor`, **sh-008**, image description: the same gap. Number 2 also has a small blue state inside it, but only number 4 is described that way. It is not the correct answer, so nothing is given away.
   - TR, end of the text: `4: doğu sınırında, 3'ün güneyinde.`
   - EN, end of the text: `4: on the eastern border, south of 3.`
4. `minor`, **mv-008**, image description: correct as it is, because here only number 4 has a small blue state inside it. Use the same words as in bb-008 and sh-008 so that all three are alike.
   - TR, end of the text: `4: doğu sınırında, 3'ün güneyinde.`
   - EN, end of the text: `4: on the eastern border, south of 3.`
5. `minor`, **sl-001**, explanation TR: Lothringen has a usual Turkish name, Loren, and the English text also has both names. Replace `Saarbrücken, Trier, Lothringen ve Pfalz-Zweibrücken` with `Saarbrücken, Trier, Loren (Lothringen) ve Pfalz-Zweibrücken`.

### Answers to the points in the brief

- **Small blue state in 008:** a sighted learner sees it too, so it is not secret information. The problem in bb-008 is that only the correct answer gets this extra detail. See findings 1, 3, and 4.
- **be-005:** right. The constitution names Weiß-Rot and the bear. The stripes are red, white, red, with one, three, and one fifth of the height. The explanation makes the difference clear.
- **hh-005:** right. The state colours are weiß-rot, and the flag has a white castle on red. The hook "first the castle, then the background" fits.
- **mv-005:** right. Five stripes, but four colours, because white comes twice. The text lists all five, so the learner can see this. The meaning of blue, yellow, and red is confirmed.
- **st-005:** right. Yellow is at the top, black at the bottom. The coat of arms has been part of the state flag since 2017. The flag without it was abolished because it was easily mixed up with the one of Baden-Württemberg.
- **Black, red, and gold in three states (ni-005, rp-005, sl-005):** confirmed. The positions of the coats of arms are right too.
- **he-002, hh-008:** both confirmed, see the table.
- **"Özgür Devleti", "Özgür Hansa Şehri":** good. The German name in brackets is what the learner sees in the test. Turkish Wikipedia has the similar "Özgür Bavyera Devleti" and "Hür Hansa Şehri Hamburg". "Özgür ve Hansa Şehri" sounds a little unusual, but it keeps the difference between Bremen and Hamburg. Keep it.
- **"semt" for Stadtteil:** good. It keeps Hemelingen apart from the Bezirke Altona and Pankow, which are "ilçe".

### Planned glossary terms

All correct and used the same way in the batch. Notes to add:

| Term | Note |
|---|---|
| Stadtteil | EN "part of the city". Not "ilçe", which is Bezirk |
| Freie Hansestadt | Bremen. EN "Free Hanseatic City" |
| Freie und Hansestadt | Hamburg. EN "Free and Hanseatic City" |
| Greif | EN "griffin". Explained in the image description, because the word is rare |
| Nesselblatt | EN "nettle leaf". Only "leaf" in the image descriptions |
| Sachsenross | EN "Saxon horse". The same horse stands for Westfalen in nw-001 |
| Rauten | Missing in the list: baklava deseni, EN "diamonds" |
| Lothringen | Missing in the list, if finding 5 is accepted: Loren, EN "Lorraine" |

### What the facts were checked against

Read on 23 December 2026. "Wikipedia" is the German one.

| Questions | Claim | Source |
|---|---|---|
| 001 | Coats of arms of all states and their figures | Wikipedia, articles on the coats of arms, compared with the pictures. Law texts for Brandenburg (HzG, bravors.brandenburg.de) and Sachsen (Art. 2 of the constitution, revosax.sachsen.de) |
| hb-001 | Key of Saint Peter, patron saint of the cathedral | Wikipedia ("Bremer Wappen") |
| mv-001, nw-001, rp-001, sl-001, st-001, sh-001 | What the parts stand for | Wikipedia, articles on the coats of arms |
| 002 | Where each district is, also for the wrong answers | Wikipedia, one article per district |
| bb-002 | Far northwest, borders three other states | Wikipedia ("Landkreis Prignitz") |
| be-002, hh-002 | Twelve districts in Berlin, seven in Hamburg | Wikipedia ("Berlin", "Bezirk Altona") |
| hb-002 | Hemelingen east of the centre, on the Weser | Wikipedia ("Hemelingen") |
| he-002 | Frankfurt has the most inhabitants in Hessen | Wikipedia ("Hessen") |
| mv-002, sl-002 | Largest and second smallest district by area | Wikipedia, articles on the two districts |
| sh-002 | Northernmost district, Sylt belongs to it | Wikipedia ("Kreis Nordfriesland") |
| th-002 | Named after the Wartburg, Luther's translation | Wikipedia ("Wartburgkreis", "Wartburg") |
| bb-005 | Red over white, coat of arms in the middle | § 3 HzG (bravors.brandenburg.de) |
| by-005, sn-005 | State colours white and blue, white and green | Art. 1 of the constitution of Bayern (gesetze-bayern.de), Art. 2 of the constitution of Sachsen (revosax.sachsen.de), Wikipedia for the stripes |
| be, bw, hb, he, mv, ni, nw, sh, st, th (005) | Colours and stripes | Wikipedia, articles on the flags |
| hh-005 | State colours weiß-rot, castle on red | Wikipedia ("Landeswappen Hamburgs", "Hamburg") |
| rp-005 | Black, red, and gold, coat of arms in the upper corner at the pole | Wikipedia ("Landesflagge von Rheinland-Pfalz") |
| sl-005 | Black, red, and gold, coat of arms in the middle | Wikipedia ("Flagge des Saarlandes") |
| ni-005, rp-005, sl-005 | Three states with these colours | Wikipedia ("Schwarz-Rot-Gold") |
| 008 | Neighbours, seas, and Berlin inside Brandenburg | Wikipedia, articles on the states |
| hh-008 | Elbe | Wikipedia ("Hamburg"): the city has land on both banks |

### Not verified

- **Law texts and official state pages:** opened only for Bayern, Brandenburg, and Sachsen. The pages I tried for the other states did not open or could not be read without a browser. I rely on Wikipedia, which quotes the laws of several states.
- **Names of districts (bw-002, he-002, st-002, rp-002):** that they are named after the Neckar, the Odenwald, the Main, the Taunus, the Magdeburger Börde, and the Westerwald is plain from the names and the location, but I found no sentence that says so.
- **st-002, th-002:** the hooks about Magdeburg and Luther are fine. The first was already checked in batch A.
- **Tone:** how natural the Turkish sounds is for the human to judge.

## Round 2

Verdict: `APPROVE`

- **Findings of round 1:** all five are applied with the proposed text, word for word: bb-008, sh-008, and mv-008 (image description, TR and EN), hb-005 (explanation, TR and EN), and sl-001 (explanation, TR).
- **Nothing else changed:** compared by script with my own copy from round 1, only these texts differ. The merged texts are the same as in `.sources/translations/m1-09-batch-b.json`.
- **Data (own script):** 460 questions in the same order. Against HEAD, exactly the 61 questions of the batch changed. German text, `correctIndex`, and image are unchanged in all 460. All 460 are `draft`, none is `reviewed`. Every question has text, four answers, and an explanation in TR and EN. All 43 image questions have an `imageAlt` in TR and EN, and no other question has one. `npm run validate:content` passes.
- **`docs/glossary.md`:** the section "Coats of arms and flags", the rows for Freie Hansestadt, Freie und Hansestadt, and Stadtteil, and the rule for seas and regions are correct and match the batch.
- **`reviews/M1-09-uncertain.md`:** the section for batch B is correct and complete. The note on st-005 is right: the introduction of the Wikipedia article says "schwarz-gelb", but the law quoted there says yellow and black.

The points under "Not verified" in round 1 still apply. None of them blocks the batch.
