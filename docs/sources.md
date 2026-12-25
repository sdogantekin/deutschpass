# Data sources

Record every official or external data source here: what it is, the exact URL, the date it was retrieved, its version, and its reuse terms.

## Einbürgerungstest question catalog (BAMF)

The BAMF PDF is the binding source for the German text (D16).

- Page: https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.html (dated 26.05.2025)
- File: https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.pdf?__blob=publicationFile&v=23
- Retrieved on: 2026-12-22. The page still linked `v=23` on that day.
- Version: "Stand: 07.05.2025" on the title page. The file was last modified on 2025-09-03. Its bookmarks still show an older date (24.06.2024). The About texts in `src/i18n/locales/tr.json` and `en.json` also contain the date 7 May 2025, so update them together with the catalog.
- Size: 191 pages, 8,970,190 bytes
- SHA-256: `edd3ed5e56a35241b6cc61aa0630482dc9e64498db508a7d6892ccee2ec707a9`
- Reuse terms: handled by the project owner

The title page says that the wording of single questions and answers can differ slightly from the questions used in the real test.

## Ordinance text (EinbTestV, Anlage 1)

Used for comparison only.

- URLs: https://www.gesetze-im-internet.de/einbtestv/BJNR164900008.html (whole ordinance) and https://www.gesetze-im-internet.de/einbtestv/anlage_1.html (questions and 49 image files)
- Retrieved on: 2026-12-22
- Version: last amended by Art. 1 V v. 21.6.2024 I Nr. 211
- Size: web pages, so no page count
- SHA-256 of `BJNR164900008.html`: `2d4c0751f052c46beb5de29ae17f700018b88c7bae46de921693da5ee2852e09`
- SHA-256 of `anlage_1.html`: `ad855f9fbc60cb60f00ddc72bd3e27c23af56389b26e0aa82c40198f0add38bf`
- Reuse terms: handled by the project owner

## Correct answers (BAMF online test centre)

Used only to find out which answer is correct. The German text comes from the PDF, and the test centre's texts, explanations, and images are not in the repository.

- URL: https://oet.bamf.de/ords/oetut/f?p=514:1 (choose a state, then "Zum Fragenkatalog")
- Retrieved on: 2026-12-22, once, with `scripts/fetch-test-centre.ts`: the 300 general questions and the 10 questions of each state, with a pause of 1.6 seconds between requests
- Version: the site shows none
- Reuse terms: handled by the project owner

How the answers are matched (`scripts/merge-answers.ts`):

- The question is found by section and number, and the correct answer by its text, never by its position. Every page has exactly one answer marked as correct.
- The page number is the same for every state, so the state is checked too: each page has the site's question list, and the key of its entry 301 is different for each state. The 16 keys were confirmed with the question images, which name the state. If the site changes its keys, the scripts stop.
- 338 questions have the same texts as the PDF. The other 122 have an explained difference: 19 image labels, 8 punctuation or spaces, 81 gendered wording, 10 spelling, and one each in gen-014, gen-035, gen-111, and gen-159. All are in `scripts/explained-answer-differences.ts`.
- The question text is an image on most pages, so it is only compared where the site has it as text (gen-014, gen-059, gen-066, gen-096, gen-111, gen-118, gen-149, gen-182, gen-184, gen-206, gen-234, gen-288).
- Some questions in the same section have the same four answers, so the answers alone do not prove the number: gen-054/060, gen-082/087, gen-117/175, gen-257/261, gen-021/130/209/226, and 001/008 of every state. They were confirmed with the question images or the site's topic labels.
- The images of all 43 image questions were compared by eye with the PDF: the numbers point to the same coat of arms, flag, state, zone, or ballot. The site often uses older, black and white pictures.
- Some answers can go out of date. Check them again before each release:
  - gen-075 (federal president): most urgent, probably out of date from March 2027.
  - gen-072 and gen-073: change with the government or the Bundestag.
  - by-004, he-004, rp-004, sl-004, and sn-004: voting age 18 in local elections, depends on state law.
  - st-006 (Landeszentrale für politische Bildung in Sachsen-Anhalt): the party that has formed the state government since 8 December 2026 announced in its election programme that it would replace the institution (statement of 27 May 2026 on https://lpb.sachsen-anhalt.de/). It still existed on 2026-12-22. Check the institution and the BAMF catalogue before each release.
  - gen-213: Destatis gives 83.2 million for 30 September 2026 (read on 2026-12-22), and the number is falling. 84 million is still the closest of the four answers.
  - gen-236 (number of EU members).
  - gen-297 (largest group of migrants): Destatis, press release 377 of 29 October 2026 (https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/10/PD26_377_122.html, read on 2026-12-22). In 2025, about 2.6 million people had a Turkish immigration history, the largest group. This counts people who immigrated themselves (about 1.5 million) and people born in Germany whose parents both immigrated (about 1.2 million). Among people who immigrated themselves, those born in Poland were the largest group and those born in Turkey the second largest. The official answer stays "Türkei", but BAMF may change it.
  - gen-256: the rules for opening a restaurant differ by state, and some only require a notification. The explanation should not say that a permit is needed everywhere.
  - gen-066 (largest Jewish communities): depends on the number of members. German Wikipedia, read on 2026-12-22: Berlin over 10,000, Munich 9,148 (2024). No official figure was found for Berlin.
  - gen-071: the guest house in Meseberg ends in January 2027, and Bellevue is being renovated from summer 2026 to about 2034 (German Wikipedia, read on 2026-12-22). The correct answer stays, but BAMF may change the wrong ones.
  - gen-120 (electoral system): § 1 (2) BWahlG now names only the "Grundsätze der Verhältniswahl" (https://www.gesetze-im-internet.de/bwahlg/__1.html, read on 2026-12-22). The official answer still names both systems, and BAMF may change it.

## Which state counts in the test (BAMF)

- URL: https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/Einbuergerung/einbuergerung-node.html (dated 22.12.2026)
- Read on: 2026-12-23
- Used for: the hint at the state choice. Three questions of the test are about the state where the person's main residence (Erstwohnsitz) is registered.

## What the sources contain

- **Count:** both have 300 general questions and 10 for each of the 16 states, 460 in total, with 4 answers each.
- **Correct answers:** not marked in either source. They come from the BAMF online test centre (see above).
- **Topics:** no topic per question. The PDF only has the headings for general and state questions. The ordinance names three subject areas for the general questions, but does not say which question belongs to which.
- **Image descriptions:** the PDF has a German text description for each of its 100 question images. They can help with `imageAlt`, but some may give away the answer. `pdfinfo -struct-text` prints them.

### Points for the parser

- gen-184 and gen-206: the PDF repeats the question number at the start of the question text.
- gen-055, gen-070, gen-130, gen-181, gen-216, gen-235: a caption line stands between image and answers. It is not part of the question.
- gen-021, gen-209, gen-226, and 001 of every state: a line with the labels "Bild 1" to "Bild 4" stands between question and answers. It is not part of the question.
- The PDF uses two different checkbox characters. The second one is in gen-059, gen-066, gen-096, gen-111, gen-118, gen-149, gen-182, gen-184, gen-206, and gen-288.
- 31 words in question texts are underlined for emphasis (30 times "nicht", once "keine"). Plain text extraction loses this, and the app does not keep it. The line below gen-066 is a separator.
- Quotation marks are straight in the PDF, except in gen-206. gen-052 has three dots instead of the ellipsis character.
- gen-044: answer 2 starts with a capital "Die" in the PDF, a slip that the translations should not copy.
- gen-201: the PDF has a spelling mistake in answer 4.
- gen-287: the PDF has a lower-case "ihr" where the ordinance has "Ihr". The German text stays as in the PDF, and the translations use "your".
- Images: the BAMF logo is on every page, also with a description. Skip it. Some images have a separate transparency mask (for example on pages 9, 48, 64, 78, and 85), which is lost if only the raw image is extracted.
- Ordinance: bb-003 is wrongly numbered as a second question 2. gen-187, gen-216, and gen-226 use a table layout.

## Differences between PDF and ordinance

Compared by script on 2026-12-22. The answer order is the same in all 460 questions. Each question is counted once, under its most important difference.

| Kind of difference | Count | Questions |
|---|---|---|
| None | 281 | |
| Image label only ("Bild 1" instead of "1") | 19 | gen-021, gen-209, gen-226, and 001 of every state |
| Only spaces, quotation marks, dots, or final punctuation | 37 | gen-013, gen-019, gen-052, gen-062, gen-093, gen-102, gen-115, gen-117, gen-121, gen-123, gen-149, gen-158, gen-166, gen-167, gen-168, gen-183, gen-185, gen-187, gen-196, gen-199, gen-202, gen-208, gen-211, gen-215, gen-219, gen-237, gen-239, gen-254, gen-260, gen-261, gen-262, gen-291, bb-007, bw-007, by-007, he-007, mv-007 |
| Only gendered wording (order or form of the pairs) | 95 | gen-003, gen-005, gen-009, gen-017, gen-037, gen-039, gen-041, gen-046, gen-047, gen-048, gen-053, gen-057, gen-058, gen-061, gen-065, gen-068, gen-070, gen-071, gen-081, gen-082, gen-083, gen-084, gen-085, gen-086, gen-087, gen-088, gen-098, gen-099, gen-105, gen-106, gen-108, gen-113, gen-119, gen-124, gen-125, gen-126, gen-127, gen-128, gen-129, gen-131, gen-132, gen-135, gen-136, gen-140, gen-141, gen-142, gen-143, gen-144, gen-145, gen-147, gen-150, gen-178, gen-231, gen-252, gen-270, gen-273, gen-275, gen-276, gen-279, gen-282, gen-286, gen-297, gen-298, gen-299, bw-009, bw-010, by-009, by-010, be-010, bb-009, bb-010, hb-010, hh-009, hh-010, he-009, he-010, mv-009, mv-010, ni-009, ni-010, nw-009, nw-010, rp-009, rp-010, sl-009, sl-010, sn-009, sn-010, st-009, st-010, sh-006, sh-009, sh-010, th-009, th-010 |
| Spelling, capital letters, or word form | 12 | gen-023, gen-044, gen-045, gen-101, gen-103, gen-134, gen-138, gen-201, gen-272, gen-287, be-009, hb-009 |
| Extra number or caption in the PDF, same question | 6 | gen-055, gen-130, gen-181, gen-184, gen-206, gen-216 |
| Changed wording | 8 | See below |
| Changed answer options | 2 | gen-072, gen-073 |

| ID | Change in the PDF |
|---|---|
| gen-014 | Question: a phrase meaning "for example" is missing |
| gen-035 | Answer 1: singular instead of plural |
| gen-072 | Answers 3 and 4: other names |
| gen-073 | Answers 1, 3, and 4: other party combinations |
| gen-111 | Question: plural instead of singular |
| gen-159 | Answer 4: article removed |
| gen-204 | Answer 1: shorter country name |
| gen-235 | Question: a word meaning "then" added before two offices |
| gen-293 | Question: other preposition |
| gen-300 | Question: full country name, and gendered wording |

gen-072 and gen-073 depend on current politics, so the correct answer may differ between the two versions.

## Questions with images

43 questions have images: 11 general and 32 state questions. The same 43 have images in the ordinance, but in black and white or grey, and some show a different picture (for example gen-181 and image 3 of mv-001). Use the PDF images.

`scripts/extract-images.ts` cuts them out of the rendered PDF pages. Four pictures become one image, two by two, each with its own label copied from the page. Question text, captions, and the logo are left out. All 43 results were compared by eye with their page.

| ID | PDF page | Kind |
|---|---|---|
| gen-021 | 9 | Coats of arms and emblems, 4 images |
| gen-055 | 21 | Photo of a building |
| gen-070 | 27 | Historical photo |
| gen-130 | 48 | Four sample ballots in 1 image |
| gen-176 | 64 | Map of Germany |
| gen-181 | 67 | Historical photo |
| gen-187 | 70 | Flag, 1 image |
| gen-209 | 78 | Coats of arms and emblems, 4 images |
| gen-216 | 81 | Photo of an interior |
| gen-226 | 85 | Flags, 4 images |
| gen-235 | 88 | Historical photo |
| bw-001 | 112 | Coats of arms, 4 images |
| bw-008 | 115 | Map of Germany, 1 image |
| by-001 | 117 | Coats of arms, 4 images |
| by-008 | 120 | Map of Germany, 1 image |
| be-001 | 122 | Coats of arms, 4 images |
| be-008 | 125 | Map of Germany, 1 image |
| bb-001 | 127 | Coats of arms, 4 images |
| bb-008 | 130 | Map of Germany, 1 image |
| hb-001 | 132 | Coats of arms, 4 images |
| hb-008 | 135 | Map of Germany, 1 image |
| hh-001 | 137 | Coats of arms, 4 images |
| hh-008 | 140 | Map of Germany, 1 image |
| he-001 | 142 | Coats of arms, 4 images |
| he-008 | 145 | Map of Germany, 1 image |
| mv-001 | 147 | Coats of arms, 4 images |
| mv-008 | 150 | Map of Germany, 1 image |
| ni-001 | 152 | Coats of arms, 4 images |
| ni-008 | 155 | Map of Germany, 1 image |
| nw-001 | 157 | Coats of arms, 4 images |
| nw-008 | 160 | Map of Germany, 1 image |
| rp-001 | 162 | Coats of arms, 4 images |
| rp-008 | 165 | Map of Germany, 1 image |
| sl-001 | 167 | Coats of arms, 4 images |
| sl-008 | 170 | Map of Germany, 1 image |
| sn-001 | 172 | Coats of arms, 4 images |
| sn-008 | 175 | Map of Germany, 1 image |
| st-001 | 177 | Coats of arms, 4 images |
| st-008 | 180 | Map of Germany, 1 image |
| sh-001 | 182 | Coats of arms, 4 images |
| sh-008 | 185 | Map of Germany, 1 image |
| th-001 | 187 | Coats of arms, 4 images |
| th-008 | 190 | Map of Germany, 1 image |

## B1 flashcard decks (original content)

- The decks in `content/b1/decks/` are original content, written for this project as drafts by an agent. Only the project owner marks cards as `reviewed`.
- Raw material: the project owner's own word list, 200 nouns, 300 verbs, and 50 adjectives, from https://github.com/sdogantekin/german-learning-cards (`data/*.csv`). The owner compiled it and confirmed this on 2026-12-23. Its files are named after telc, but only by name.
- Words were chosen from the list where they fit the topic, and checked. The other words, the translations, and all example sentences were newly written.
- No official telc or Goethe word list, exam text, or task was used.
- Articles, plurals, and verb forms were checked in DWDS (https://www.dwds.de) on 2026-12-23.

## Deck `meinung` and lesson `trennbare-verben` (M3f)

Both are original content, drafts by an agent. The sources were used only to check rules and forms. No sentence, table, or exercise comes from them.

- Read on: 2026-12-25
- DWDS (https://www.dwds.de): articles, plurals, verb forms, and kinds of words of 12 entries of the deck, and the forms of überweisen, umziehen, ankommen, and empfehlen in the lesson and the decks. Not every card was looked up in the review.
- Duden (https://www.duden.de/suchen/dudenonline/wahrscheinlich): "wahrscheinlich" has an entry as an adverb and one as an adjective. The card uses the adverb.
- German Wikipedia, https://de.wikipedia.org/wiki/Präfix-_und_Partikelverben_im_Deutschen: stressed parts separate, be, ent, er, ge, ver, and zer never do, and how the participle is formed. It does not list "emp".
- German Wikipedia, https://de.wikipedia.org/wiki/Partikelverb: one word at the end of a subordinate clause, and "ge" after the prefix in the participle.
- mein-deutschbuch.de, https://mein-deutschbuch.de/trennbare-verben/: the stress rule, the prefix at the end of a main clause, the separable prefixes, the inseparable ones with "emp", and that über and um can do both.

## Decks `menschen`, `essen`, `medien`, `umwelt`, `gesellschaft`, and five lessons (M3f)

The decks and the lessons `imperativ`, `reflexive-verben`, `lassen-und-brauchen`, `genitiv`, and `wortbildung` are original content, drafts by an agent. The sources were used only to check rules and forms. No sentence, table, or exercise comes from them. No word list of an exam was opened.

- Read on: 2026-12-25
- DWDS (https://www.dwds.de): the article and plural of every noun and the past forms of every verb in the five decks, compared by script. Some nouns have a plural in DWDS that is rare or changes the meaning in everyday German ("Nachtisch", "Werbung", "Natur", "Luft", "Klima", "Heimat"); their cards say singular only.
- DWDS, https://www.dwds.de/wb/brauchen: "nicht brauchen" and "nur brauchen" with "zu"; without "zu" it is colloquial.
- DWDS, https://www.dwds.de/wb/lassen: the meanings "have something done" and "allow", and "lassen" instead of the participle after another infinitive. Also German Wikipedia, https://de.wikipedia.org/wiki/Ersatzinfinitiv.
- German Wikipedia, https://de.wikipedia.org/wiki/Imperativ_(Modus): the form for "ihr", "gib" with the changed vowel, "fahr" without the umlaut, "sei, seid, seien Sie".
- mein-deutschbuch.de, https://mein-deutschbuch.de/reflexive-verben/: the forms of the pronoun, and the dative when there is another object in the accusative.
- mein-deutschbuch.de, https://mein-deutschbuch.de/perfekt/: all reflexive verbs take "haben" in the perfect.
- mein-deutschbuch.de, https://mein-deutschbuch.de/genitiv/: the endings, names with "-s" before the noun, and "von" with the dative.
- German Wikipedia, https://de.wikipedia.org/wiki/Genitiv: "wegen", "trotz", and "während" with the genitive, and with the dative in spoken German.
- mein-deutschbuch.de, https://mein-deutschbuch.de/komposita/: the last noun decides the article of a compound.
- German Wikipedia, https://de.wikipedia.org/wiki/Genus and https://de.wikipedia.org/wiki/Fugenlaut: the articles of "-ung", "-heit", "-keit", "-schaft", "-in", and "-chen", and the "-s-" between two parts.
- DWDS, https://www.dwds.de/wb/un-, https://www.dwds.de/wb/-los, and https://www.dwds.de/wb/-bar: the meanings of these parts.

## Requirements for naturalization (home page and About page)

For the text "You pass with 17 of 33" on the home page, and for the note "The test and B1 German are not the only requirements for citizenship. There are others, and some people may be exempt." with its link on the About page. The app gives no other information about naturalization.

- § 10 StAG: https://www.gesetze-im-internet.de/stag/__10.html. Paragraph 1 sentence 1 no. 6 and paragraph 4: sufficient German, which means level B1. Paragraph 1 sentence 1 no. 7 and paragraph 5: knowledge of the legal and social order, as a rule proven by passing the Einbürgerungstest. Paragraphs 4, 4a, and 6: exemptions. The law has more requirements than these two.
- BAMF, "Einbürgerung in Deutschland": https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/Einbuergerung/einbuergerung-node.html. The page linked in the app. It names all requirements and says that exceptions are possible in certain cases.
- Read on: 2026-12-24

## Notes

- Do not use telc or Goethe exam texts, tasks, or official word lists. All B1 content is original.
